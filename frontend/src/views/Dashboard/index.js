import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Row, Col, Input, message } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import moment from "moment";

import { fetchAllFilms } from "../../services/filmService";
import { startLoading, stopLoading } from "../../store/uiSlice";

function Dashboard() {
  const [films, setFilms] = useState([]);
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const loadFilms = async () => {
    try {
      dispatch(startLoading());
      const response = await fetchAllFilms();
      if (response.success) setFilms(response.data);
      else message.error(response.message);
      dispatch(stopLoading());
    } catch (err) {
      message.error("Failed to load films.");
      dispatch(stopLoading());
    }
  };

  useEffect(() => { loadFilms(); }, []);

  const filteredFilms = films.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase())
  );

  const openFilm = (id) => {
    navigate(`/film/${id}?date=${moment().format("YYYY-MM-DD")}`);
  };

  return (
    <>
      <Row justify="center" style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Input
            placeholder="Search films..."
            prefix={<SearchOutlined />}
            onChange={(e) => setQuery(e.target.value)}
            size="large"
          />
        </Col>
      </Row>

      <Row gutter={[24, 40]} justify="center">
        {filteredFilms.map((film) => (
          <Col key={film._id} xs={24} sm={12} md={8} lg={6}>
            <div className="film-card" onClick={() => openFilm(film._id)}>
              <img
                src={film.coverImage}
                alt={film.name}
                className="film-poster"
              />
              <h3 className="film-title">{film.name}</h3>
            </div>
          </Col>
        ))}
      </Row>
    </>
  );
}

export default Dashboard;
