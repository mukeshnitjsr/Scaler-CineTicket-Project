const request = require("supertest");
const app = require("../app");
const Account = require("../models/Account");

describe("Auth", () => {
  test("signup rejects a self-assigned admin role outright", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Sneaky User",
      email: "sneaky@test.com",
      password: "password123",
      role: "admin",
    });

    expect(res.status).toBe(400);
    const stored = await Account.findOne({ email: "sneaky@test.com" });
    expect(stored).toBeNull();
  });

  test("signup with an unrecognized role string is rejected the same way", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Sneaky User 2",
      email: "sneaky2@test.com",
      password: "password123",
      role: "superadmin",
    });
    expect(res.status).toBe(400);
  });

  test("signup allows the vendor role", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Venue Owner",
      email: "vendor@test.com",
      password: "password123",
      role: "vendor",
    });

    expect(res.status).toBe(201);
    const stored = await Account.findOne({ email: "vendor@test.com" });
    expect(stored.role).toBe("vendor");
  });

  test("rejects duplicate email signup", async () => {
    await request(app).post("/api/auth/signup").send({
      fullName: "First",
      email: "dup@test.com",
      password: "password123",
    });
    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Second",
      email: "dup@test.com",
      password: "password123",
    });
    expect(res.status).toBe(409);
  });

  test("signin returns a token and profile hides password/otp", async () => {
    await request(app).post("/api/auth/signup").send({
      fullName: "Login User",
      email: "login@test.com",
      password: "password123",
    });

    const signinRes = await request(app).post("/api/auth/signin").send({
      email: "login@test.com",
      password: "password123",
    });
    expect(signinRes.status).toBe(200);
    expect(signinRes.body.data).toBeTruthy();

    const profileRes = await request(app)
      .get("/api/auth/profile")
      .set("Authorization", `Bearer ${signinRes.body.data}`);
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.password).toBeUndefined();
    expect(profileRes.body.data.otp).toBeUndefined();
  });

  test("signin with the wrong password is rejected", async () => {
    await request(app).post("/api/auth/signup").send({
      fullName: "Wrong Pass",
      email: "wrongpass@test.com",
      password: "password123",
    });
    const res = await request(app).post("/api/auth/signin").send({
      email: "wrongpass@test.com",
      password: "not-the-password",
    });
    expect(res.status).toBe(401);
  });
});
