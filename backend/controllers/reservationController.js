const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Reservation = require("../models/Reservation");
const Screening = require("../models/Screening");

// amount is computed on the server from the screening price
exports.createPaymentIntent = async (req, res) => {
  try {
    const { screening, seatNumbers } = req.body;

    const screeningDoc = await Screening.findById(screening);
    if (!screeningDoc) {
      return res.status(404).json({ success: false, message: "Screening not found." });
    }

    const uniqueSeats = [...new Set(seatNumbers)];
    const outOfRange = uniqueSeats.some((seat) => seat < 1 || seat > screeningDoc.capacity);
    if (outOfRange) {
      return res.status(400).json({ success: false, message: "One or more seat numbers are invalid for this screening." });
    }

    const alreadyTaken = uniqueSeats.some((seat) => screeningDoc.reservedSeats.includes(seat));
    if (alreadyTaken) {
      return res.status(409).json({ success: false, message: "One or more selected seats are already booked." });
    }

    const amount = Math.round(uniqueSeats.length * screeningDoc.pricePerSeat * 100);

    const intent = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      payment_method_types: ["card"],
      description: "CineTicket - Movie Ticket Purchase",
      metadata: {
        screening,
        userId: req.userId,
        seatNumbers: JSON.stringify(uniqueSeats),
      },
    });

    res.status(200).json({
      success: true,
      message: "Payment intent created.",
      data: { clientSecret: intent.client_secret, amount },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Payment initiation failed: " + error.message });
  }
};

exports.createReservation = async (req, res) => {
  try {
    const { screening, paymentIntentId } = req.body;

    const alreadyUsed = await Reservation.findOne({ paymentId: paymentIntentId });
    if (alreadyUsed) {
      return res.status(409).json({ success: false, message: "This payment has already been used for a booking." });
    }

    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (!intent || intent.metadata.userId !== req.userId || intent.metadata.screening !== screening) {
      return res.status(403).json({ success: false, message: "This payment does not match your booking request." });
    }
    if (intent.status !== "succeeded") {
      return res.status(402).json({ success: false, message: "Payment has not completed successfully." });
    }

    // use seats stored on the intent, not what the client sends now
    const seatNumbers = JSON.parse(intent.metadata.seatNumbers);

    const updatedScreening = await Screening.findOneAndUpdate(
      { _id: screening, reservedSeats: { $nin: seatNumbers } },
      { $push: { reservedSeats: { $each: seatNumbers } } },
      { new: true }
    );

    if (!updatedScreening) {
      // seats got taken after payment, refund
      await stripe.refunds.create({ payment_intent: paymentIntentId });
      return res.status(409).json({
        success: false,
        message: "One or more selected seats were just booked by someone else. Your payment has been refunded.",
      });
    }

    const reservation = await Reservation.create({
      screening,
      customer: req.userId,
      seatNumbers,
      paymentId: paymentIntentId,
    });

    res.status(201).json({
      success: true,
      message: "Reservation confirmed!",
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getUserReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ customer: req.userId })
      .populate("customer", "fullName email")
      .populate({
        path: "screening",
        populate: [
          { path: "film", model: "Film" },
          { path: "venue", model: "Venue" },
        ],
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Reservations fetched.",
      data: reservations,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.handleStripeWebhook = (req, res) => {
  const signature = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return res.status(400).json({ success: false, message: `Webhook signature verification failed: ${error.message}` });
  }

  switch (event.type) {
    case "payment_intent.succeeded":
      console.log(`PaymentIntent ${event.data.object.id} succeeded.`);
      break;
    case "payment_intent.payment_failed":
      console.log(`PaymentIntent ${event.data.object.id} failed.`);
      break;
    default:
      break;
  }

  res.status(200).json({ received: true });
};
