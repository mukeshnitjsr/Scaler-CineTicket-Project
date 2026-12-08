const { body, param } = require("express-validator");

exports.signupRules = [
  body("fullName").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("role").optional().isIn(["customer", "vendor"]).withMessage("Invalid account type"),
];

exports.signinRules = [
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

exports.forgotPasswordRules = [
  body("email").isEmail().withMessage("A valid email is required"),
];

exports.resetPasswordRules = [
  param("email").isEmail().withMessage("A valid email is required"),
  body("otp").trim().notEmpty().withMessage("OTP is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];
