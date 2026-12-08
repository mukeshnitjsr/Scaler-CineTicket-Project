const { body } = require("express-validator");

exports.createScreeningRules = [
  body("label").trim().notEmpty().withMessage("Screening label is required"),
  body("screeningDate").isISO8601().withMessage("Screening date must be a valid date"),
  body("startTime").matches(/^\d{2}:\d{2}$/).withMessage("Start time must be in HH:mm format"),
  body("film").isMongoId().withMessage("A valid film id is required"),
  body("venue").isMongoId().withMessage("A valid venue id is required"),
  body("pricePerSeat").isFloat({ min: 0 }).withMessage("Price per seat must be a positive number"),
  body("capacity").isInt({ min: 1 }).withMessage("Capacity must be a positive integer"),
];

exports.modifyScreeningRules = [
  body("screeningId").isMongoId().withMessage("A valid screeningId is required"),
  body("venue").isMongoId().withMessage("A valid venue id is required"),
  body("pricePerSeat").optional().isFloat({ min: 0 }).withMessage("Price per seat must be a positive number"),
  body("capacity").optional().isInt({ min: 1 }).withMessage("Capacity must be a positive integer"),
];

exports.removeScreeningRules = [
  body("screeningId").isMongoId().withMessage("A valid screeningId is required"),
];

exports.byVenueRules = [
  body("venueId").isMongoId().withMessage("A valid venueId is required"),
];

exports.byFilmRules = [
  body("film").isMongoId().withMessage("A valid film id is required"),
  body("screeningDate").isISO8601().withMessage("screeningDate must be a valid date"),
];

exports.detailsRules = [
  body("screeningId").isMongoId().withMessage("A valid screeningId is required"),
];
