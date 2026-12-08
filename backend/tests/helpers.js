const jwt = require("jsonwebtoken");
const Account = require("../models/Account");

const createAccountAndToken = async ({ role = "customer", email, fullName = "Test User" } = {}) => {
  const account = await Account.create({
    fullName,
    email: email || `${role}-${Date.now()}-${Math.floor(Math.random() * 100000)}@test.com`,
    password: "password123",
    role,
  });
  const token = jwt.sign({ id: account._id.toString(), role: account.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  return { account, token };
};

module.exports = { createAccountAndToken };
