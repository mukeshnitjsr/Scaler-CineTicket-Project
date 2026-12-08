import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Row, Col, Input, Divider, message } from "antd";
import { CalendarOutlined } from "@ant-design/icons";
import moment from "moment";

import { fetchFilmById } from "../../services/filmService";
import { fetchVenuesByFilm } from "../../services/screeningService";
import { startLoading, stopLoading } from "../../store/uiSlice";

function FilmDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [film, setFilm] = useState(null);
  const [selectedDate, setSelectedDate] = useState(moment().format("YYYY-MM-DD"));
  const [venuesWithScreenings, setVenuesWithScreenings] = useState([]);

  const loadFilm = async () => {
    try {
      dispatch(startLoading());
      const response = await fetchFilmById(id);
      if (response.success) setFilm(response.data);
      else message.error(response.message);
      dispatch(stopLoading());
    } catch (err) {
      message.error("Failed to load film details.");
      dispatch(stopLoading());
    }
  };

  const loadVenues = async () => {
    try {
      dispatch(startLoading());
      const response = await fetchVenuesByFilm({ film: id, screeningDate: selectedDate });
      if (response.success) setVenuesWithScreenings(response.data);
      else message.error(response.message);
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  useEffect(() => { loadFilm(); }, []);
  useEffect(() => { loadVenues(); }, [selectedDate]);

  const onDateChange = (e) => {
    setSelectedDate(e.target.value);
    navigate(`/film/${id}?date=${e.target.value}`);
  };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      {film && (
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <img src={film.coverImage} width={150} alt={film.name} style={{ borderRadius: 8 }} />
          <div style={{ flex: 1 }}>
            <h1 style={{ marginTop: 0 }}>{film.name}</h1>
            <p><strong>Language:</strong> {film.language}</p>
            <p><strong>Category:</strong> {film.category}</p>
            <p><strong>Release:</strong> {moment(film.launchDate).format("MMM Do, YYYY")}</p>
            <p><strong>Duration:</strong> {film.runtime} minutes</p>
            <hr />
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
              <label>Select Date:</label>
              <Input
                type="date"
                value={selectedDate}
                min={moment().format("YYYY-MM-DD")}
                onChange={onDateChange}
                style={{ maxWidth: 200 }}
                prefix={<CalendarOutlined />}
              />
            </div>
          </div>
        </div>
      )}

      {venuesWithScreenings.length === 0 && (
        <div style={{ paddingTop: 24 }}>
          <h2 style={{ color: "#1890ff" }}>No screenings available for this date.</h2>
        </div>
      )}

      {venuesWithScreenings.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h2>Available Venues</h2>
          {venuesWithScreenings.map((venue) => (
            <div key={venue._id}>
              <Row gutter={24}>
                <Col xs={24} lg={8}>
                  <h3>{venue.venueName}</h3>
                  <p>{venue.location}</p>
                </Col>
                <Col xs={24} lg={16}>
                  <ul className="screening-times">
                    {venue.screenings
                      .sort((a, b) => moment(a.startTime, "HH:mm") - moment(b.startTime, "HH:mm"))
                      .map((s) => (
                        <li key={s._id} onClick={() => navigate(`/select-seats/${s._id}`)}>
                          {moment(s.startTime, "HH:mm").format("hh:mm A")}
                        </li>
                      ))}
                  </ul>
                </Col>
              </Row>
              <Divider />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FilmDetails;
