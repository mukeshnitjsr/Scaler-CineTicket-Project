const { body } = require("express-validator");

exports.createIntentRules = [
  body("screening").isMongoId().withMessage("A valid screening id is required"),
  body("seatNumbers").isArray({ min: 1 }).withMessage("At least one seat must be selected"),
  body("seatNumbers.*").isInt({ min: 1 }).withMessage("Seat numbers must be positive integers"),
];

exports.bookRules = [
  body("screening").isMongoId().withMessage("A valid screening id is required"),
  body("paymentIntentId").trim().notEmpty().withMessage("paymentIntentId is required"),
];
