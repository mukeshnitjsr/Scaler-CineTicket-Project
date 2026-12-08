const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    screening: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Screening",
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    seatNumbers: {
      type: [Number],
      required: [true, "At least one seat must be selected"],
    },
    paymentId: {
      type: String,
      required: [true, "Payment ID is required"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reservation", reservationSchema);
