const router = require("express").Router();
const verifyToken = require("../middlewares/verifyToken");
const validate = require("../middlewares/validate");
const { createIntentRules, bookRules } = require("../validators/reservationValidators");
const {
  createPaymentIntent,
  createReservation,
  getUserReservations,
} = require("../controllers/reservationController");

router.post("/create-intent", verifyToken, createIntentRules, validate, createPaymentIntent);
router.post("/book", verifyToken, bookRules, validate, createReservation);
router.get("/my-bookings", verifyToken, getUserReservations);

module.exports = router;
