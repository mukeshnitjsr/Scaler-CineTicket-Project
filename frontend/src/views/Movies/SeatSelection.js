import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Card, Row, Col, Button, message } from "antd";
import moment from "moment";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

import { fetchScreeningById } from "../../services/screeningService";
import { createPaymentIntent, bookSeats } from "../../services/reservationService";
import { startLoading, stopLoading } from "../../store/uiSlice";

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY || "pk_test_your_key_here");

const cardElementOptions = {
  style: {
    base: { fontSize: "16px", color: "#1f1f1f", "::placeholder": { color: "#999999" } },
    invalid: { color: "#ff4d4f" },
  },
};

function CheckoutForm({ screeningId, pickedSeats, totalAmount, onBooked }) {
  const stripe = useStripe();
  const elements = useElements();
  const dispatch = useDispatch();
  const [submitting, setSubmitting] = useState(false);

  const handlePay = async () => {
    if (!stripe || !elements) return;
    try {
      setSubmitting(true);
      dispatch(startLoading());

      // server recalculates the amount anyway
      const intentRes = await createPaymentIntent({ screening: screeningId, seatNumbers: pickedSeats });
      if (!intentRes.success) {
        message.error(intentRes.message);
        return;
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(intentRes.data.clientSecret, {
        payment_method: { card: elements.getElement(CardElement) },
      });

      if (error) {
        message.error(error.message);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        const bookRes = await bookSeats({ screening: screeningId, paymentIntentId: paymentIntent.id });
        if (bookRes.success) {
          message.success("Booking confirmed!");
          onBooked();
        } else {
          message.error(bookRes.message);
        }
      }
    } catch (err) {
      message.error("Booking failed.");
    } finally {
      setSubmitting(false);
      dispatch(stopLoading());
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "20px auto" }}>
      <div style={{ padding: 12, border: "1px solid #d9d9d9", borderRadius: 6, marginBottom: 16 }}>
        <CardElement options={cardElementOptions} />
      </div>
      <Button type="primary" shape="round" size="large" block loading={submitting} onClick={handlePay}>
        Pay ₹{totalAmount}
      </Button>
    </div>
  );
}

function SeatSelection() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [screening, setScreening] = useState(null);
  const [pickedSeats, setPickedSeats] = useState([]);

  const SEATS_PER_ROW = 12;

  const loadScreening = async () => {
    try {
      dispatch(startLoading());
      const response = await fetchScreeningById({ screeningId: id });
      if (response.success) setScreening(response.data);
      else message.error(response.message);
      dispatch(stopLoading());
    } catch (err) {
      message.error("Failed to load screening.");
      dispatch(stopLoading());
    }
  };

  useEffect(() => { loadScreening(); }, []);

  const toggleSeat = (seatNum) => {
    if (screening.reservedSeats.includes(seatNum)) return;
    setPickedSeats((prev) =>
      prev.includes(seatNum) ? prev.filter((s) => s !== seatNum) : [...prev, seatNum]
    );
  };

  const getSeatStatus = (seatNum) => {
    if (screening.reservedSeats.includes(seatNum)) return "reserved";
    if (pickedSeats.includes(seatNum)) return "picked";
    return "available";
  };

  const renderSeatGrid = () => {
    const totalRows = Math.ceil(screening.capacity / SEATS_PER_ROW);

    return (
      <div className="seat-layout">
        <p className="screen-label">Screen</p>
        <div className="screen-indicator" />

        <div className="seat-grid">
          {Array.from({ length: totalRows }, (_, row) =>
            Array.from({ length: SEATS_PER_ROW }, (_, col) => {
              const seatNum = row * SEATS_PER_ROW + col + 1;
              if (seatNum > screening.capacity) return null;
              return (
                <button
                  key={seatNum}
                  className={`seat ${getSeatStatus(seatNum)}`}
                  onClick={() => toggleSeat(seatNum)}
                  disabled={screening.reservedSeats.includes(seatNum)}
                >
                  {seatNum}
                </button>
              );
            })
          )}
        </div>

        <div className="booking-summary">
          <span>Selected: {pickedSeats.join(", ") || "None"}</span>
          <span>Total: ₹{pickedSeats.length * screening.pricePerSeat}</span>
        </div>
      </div>
    );
  };

  if (!screening) return null;

  const totalAmount = pickedSeats.length * screening.pricePerSeat;

  return (
    <Row gutter={24}>
      <Col span={24}>
        <Card
          title={
            <div>
              <h2 style={{ margin: 0 }}>{screening.film.name}</h2>
              <p style={{ margin: 0 }}>{screening.venue.venueName} — {screening.venue.location}</p>
            </div>
          }
          extra={
            <div>
              <p><strong>Screening:</strong> {screening.label}</p>
              <p><strong>Date:</strong> {moment(screening.screeningDate).format("MMM Do, YYYY")} at {moment(screening.startTime, "HH:mm").format("hh:mm A")}</p>
              <p><strong>Price:</strong> ₹{screening.pricePerSeat} | <strong>Available:</strong> {screening.capacity - screening.reservedSeats.length} seats</p>
            </div>
          }
        >
          {renderSeatGrid()}

          {pickedSeats.length > 0 && (
            <Elements stripe={stripePromise}>
              <CheckoutForm
                screeningId={id}
                pickedSeats={pickedSeats}
                totalAmount={totalAmount}
                onBooked={() => navigate("/my-bookings")}
              />
            </Elements>
          )}
        </Card>
      </Col>
    </Row>
  );
}

export default SeatSelection;
