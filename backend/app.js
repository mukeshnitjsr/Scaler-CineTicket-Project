const express = require("express");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
const cors = require("cors");
require("dotenv").config();

const { handleStripeWebhook } = require("./controllers/reservationController");

const app = express();

// stripe webhook needs the raw body, so it goes before the json parser
app.post("/api/reservations/webhook", express.raw({ type: "application/json" }), handleStripeWebhook);

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());
app.use(mongoSanitize());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: "Too many requests, please try later." }
});
app.use("/api/", apiLimiter);

const authRoutes = require("./routes/authRoutes");
const filmRoutes = require("./routes/filmRoutes");
const venueRoutes = require("./routes/venueRoutes");
const screeningRoutes = require("./routes/screeningRoutes");
const reservationRoutes = require("./routes/reservationRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/films", filmRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/screenings", screeningRoutes);
app.use("/api/reservations", reservationRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Internal server error" });
});

module.exports = app;
