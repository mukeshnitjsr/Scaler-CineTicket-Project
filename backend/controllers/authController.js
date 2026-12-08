const Account = require("../models/Account");
const jwt = require("jsonwebtoken");
const sendEmail = require("../helpers/mailer");

const SELF_ASSIGNABLE_ROLES = ["customer", "vendor"];

const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

exports.signup = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    const existingAccount = await Account.findOne({ email });
    if (existingAccount) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }

    // no admin signup from the public route
    const safeRole = SELF_ASSIGNABLE_ROLES.includes(role) ? role : "customer";
    const account = await Account.create({ fullName, email, password, role: safeRole });

    res.status(201).json({
      success: true,
      message: "Account created successfully. Please sign in.",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const account = await Account.findOne({ email });
    if (!account) {
      return res.status(404).json({ success: false, message: "No account found with this email." });
    }

    const isPasswordValid = await account.verifyPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: "Incorrect password. Please try again." });
    }

    const token = generateToken(account._id, account.role);

    res.status(200).json({
      success: true,
      message: "Signed in successfully!",
      data: token,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const account = await Account.findById(req.userId).select("-password -otp -otpExpiresAt");
    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found." });
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched.",
      data: account,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required." });
    }

    const account = await Account.findOne({ email });
    if (!account) {
      return res.status(404).json({ success: false, message: "No account found with this email." });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    account.otp = otp;
    account.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await account.save();

    await sendEmail("otp.html", account.email, {
      name: account.fullName,
      otp,
    });

    res.status(200).json({ success: true, message: "OTP sent to your email." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email } = req.params;
    const { otp, password } = req.body;

    if (!otp || !password) {
      return res.status(400).json({ success: false, message: "OTP and new password are required." });
    }

    const account = await Account.findOne({ email });
    if (!account) {
      return res.status(404).json({ success: false, message: "Account not found." });
    }

    if (account.otpExpiresAt < Date.now()) {
      return res.status(410).json({ success: false, message: "OTP has expired. Request a new one." });
    }

    if (account.otp !== otp) {
      return res.status(401).json({ success: false, message: "Invalid OTP." });
    }

    account.password = password;
    account.otp = undefined;
    account.otpExpiresAt = undefined;
    await account.save();

    res.status(200).json({ success: true, message: "Password updated successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
