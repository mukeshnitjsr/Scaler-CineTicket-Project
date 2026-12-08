const request = require("supertest");
const app = require("../app");
const { createAccountAndToken } = require("./helpers");

const sampleFilm = {
  name: "Test Film",
  synopsis: "A film used for testing.",
  runtime: 120,
  category: "Drama",
  language: "English",
  launchDate: "2026-01-01",
  coverImage: "https://example.com/poster.jpg",
};

describe("Role-based access control", () => {
  test("creating a film without a token is rejected", async () => {
    const res = await request(app).post("/api/films").send(sampleFilm);
    expect(res.status).toBe(401);
  });

  test("creating a film as a customer is forbidden", async () => {
    const { token } = await createAccountAndToken({ role: "customer" });
    const res = await request(app).post("/api/films").set("Authorization", `Bearer ${token}`).send(sampleFilm);
    expect(res.status).toBe(403);
  });

  test("creating a film as admin succeeds", async () => {
    const { token } = await createAccountAndToken({ role: "admin" });
    const res = await request(app).post("/api/films").set("Authorization", `Bearer ${token}`).send(sampleFilm);
    expect(res.status).toBe(201);
  });

  test("a vendor cannot edit or approve another vendor's venue", async () => {
    const { token: vendorAToken } = await createAccountAndToken({ role: "vendor" });
    const { token: vendorBToken } = await createAccountAndToken({ role: "vendor" });

    const createRes = await request(app)
      .post("/api/venues")
      .set("Authorization", `Bearer ${vendorAToken}`)
      .send({ venueName: "Vendor A Cinema", location: "Downtown", contactNumber: "123", contactEmail: "a@venue.com" });
    expect(createRes.status).toBe(201);
    const venueId = createRes.body.data._id;

    const editRes = await request(app)
      .put("/api/venues")
      .set("Authorization", `Bearer ${vendorBToken}`)
      .send({ venueId, venueName: "Hijacked Name" });
    expect(editRes.status).toBe(403);
  });

  test("a vendor cannot self-approve their own venue", async () => {
    const { token: vendorToken } = await createAccountAndToken({ role: "vendor" });
    const createRes = await request(app)
      .post("/api/venues")
      .set("Authorization", `Bearer ${vendorToken}`)
      .send({ venueName: "Self Approve Cinema", location: "Uptown", contactNumber: "123", contactEmail: "b@venue.com" });
    const venueId = createRes.body.data._id;
    expect(createRes.body.data.approved).toBe(false);

    await request(app)
      .put("/api/venues")
      .set("Authorization", `Bearer ${vendorToken}`)
      .send({ venueId, approved: true });

    const listRes = await request(app)
      .get(`/api/venues/vendor/${createRes.body.data.managedBy}`)
      .set("Authorization", `Bearer ${vendorToken}`);
    expect(listRes.body.data[0].approved).toBe(false);
  });

  test("admin can approve a vendor's venue", async () => {
    const { token: vendorToken } = await createAccountAndToken({ role: "vendor" });
    const { token: adminToken } = await createAccountAndToken({ role: "admin" });

    const createRes = await request(app)
      .post("/api/venues")
      .set("Authorization", `Bearer ${vendorToken}`)
      .send({ venueName: "Admin Approved Cinema", location: "Midtown", contactNumber: "123", contactEmail: "c@venue.com" });
    const venueId = createRes.body.data._id;

    const approveRes = await request(app)
      .put("/api/venues")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ venueId, approved: true });
    expect(approveRes.status).toBe(200);
  });
});
