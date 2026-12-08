const { body } = require("express-validator");

exports.createFilmRules = [
  body("name").trim().notEmpty().withMessage("Film name is required"),
  body("synopsis").trim().notEmpty().withMessage("Synopsis is required"),
  body("runtime").isInt({ min: 1 }).withMessage("Runtime must be a positive number of minutes"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("language").trim().notEmpty().withMessage("Language is required"),
  body("launchDate").isISO8601().withMessage("Launch date must be a valid date"),
  body("coverImage").isURL().withMessage("Cover image must be a valid URL"),
];

exports.modifyFilmRules = [
  body("filmId").isMongoId().withMessage("A valid filmId is required"),
  body("runtime").optional().isInt({ min: 1 }).withMessage("Runtime must be a positive number of minutes"),
  body("launchDate").optional().isISO8601().withMessage("Launch date must be a valid date"),
  body("coverImage").optional().isURL().withMessage("Cover image must be a valid URL"),
];

exports.removeFilmRules = [
  body("filmId").isMongoId().withMessage("A valid filmId is required"),
];
