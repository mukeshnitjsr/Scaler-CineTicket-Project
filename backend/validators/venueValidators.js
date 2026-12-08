const { body, param } = require("express-validator");

exports.createVenueRules = [
  body("venueName").trim().notEmpty().withMessage("Venue name is required"),
  body("location").trim().notEmpty().withMessage("Location is required"),
  body("contactNumber").trim().notEmpty().withMessage("Contact number is required"),
  body("contactEmail").isEmail().withMessage("A valid contact email is required"),
];

exports.modifyVenueRules = [
  body("venueId").isMongoId().withMessage("A valid venueId is required"),
  body("contactEmail").optional().isEmail().withMessage("A valid contact email is required"),
  body("approved").optional().isBoolean().withMessage("approved must be a boolean"),
];

exports.vendorIdParamRules = [
  param("vendorId").isMongoId().withMessage("A valid vendorId is required"),
];

exports.venueIdParamRules = [
  param("venueId").isMongoId().withMessage("A valid venueId is required"),
];
