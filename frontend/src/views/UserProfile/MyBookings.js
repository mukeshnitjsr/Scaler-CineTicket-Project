import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Row, Col, Card, Button, message } from "antd";
import { Link } from "react-router-dom";
import moment from "moment";

import { fetchMyReservations } from "../../services/reservationService";
import { startLoading, stopLoading } from "../../store/uiSlice";

function MyBookings() {
  const [reservations, setReservations] = useState([]);
  const dispatch = useDispatch();

  const loadReservations = async () => {
    try {
      dispatch(startLoading());
      const response = await fetchMyReservations();
      if (response.success) setReservations(response.data);
      else message.error(response.message);
      dispatch(stopLoading());
    } catch (err) {
      message.error("Failed to load bookings.");
      dispatch(stopLoading());
    }
  };

  useEffect(() => { loadReservations(); }, []);

  if (reservations.length === 0) {
    return (
      <div style={{ textAlign: "center", paddingTop: 48 }}>
        <h2>No bookings yet!</h2>
        <p>Browse films and book your first show.</p>
        <Link to="/"><Button type="primary" size="large">Explore Films</Button></Link>
      </div>
    );
  }

  return (
    <>
      <h1>My Bookings</h1>
      <Row gutter={[16, 16]}>
        {reservations.map((res) => (
          <Col key={res._id} xs={24} lg={12}>
            <Card>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <img
                  src={res.screening.film.coverImage}
                  width={80}
                  alt={res.screening.film.name}
                  style={{ borderRadius: 6 }}
                />
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0 }}>{res.screening.film.name}</h3>
                  <p>Venue: <strong>{res.screening.venue.venueName}</strong></p>
                  <p>Seats: <strong>{res.seatNumbers.join(", ")}</strong></p>
                  <p>
                    {moment(res.screening.screeningDate).format("MMM Do, YYYY")}{" "}
                    at {moment(res.screening.startTime, "HH:mm").format("hh:mm A")}
                  </p>
                  <p>Amount: <strong>₹{res.seatNumbers.length * res.screening.pricePerSeat}</strong></p>
                  <p style={{ fontSize: 12, color: "#888" }}>Txn: {res.paymentId}</p>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
}

export default MyBookings;
