const router = require("express").Router();
const verifyToken = require("../middlewares/verifyToken");
const validate = require("../middlewares/validate");
const {
  signupRules,
  signinRules,
  forgotPasswordRules,
  resetPasswordRules,
} = require("../validators/authValidators");
const {
  signup,
  signin,
  getProfile,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

router.post("/signup", signupRules, validate, signup);
router.post("/signin", signinRules, validate, signin);
router.get("/profile", verifyToken, getProfile);
router.patch("/forgot-password", forgotPasswordRules, validate, forgotPassword);
router.patch("/reset-password/:email", resetPasswordRules, validate, resetPassword);

module.exports = router;
