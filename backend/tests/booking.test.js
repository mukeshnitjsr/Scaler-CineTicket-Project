// fake stripe so tests don't hit the network
jest.mock("stripe", () => {
  const intents = new Map();
  let counter = 0;

  const create = jest.fn(async (params) => {
    counter += 1;
    const id = `pi_test_${counter}`;
    const intent = {
      id,
      client_secret: `${id}_secret_test`,
      status: "succeeded",
      amount: params.amount,
      metadata: params.metadata,
    };
    intents.set(id, intent);
    return intent;
  });
  const retrieve = jest.fn(async (id) => intents.get(id));
  const refundsCreate = jest.fn(async () => ({ id: "re_test" }));

  return jest.fn().mockImplementation(() => ({
    paymentIntents: { create, retrieve },
    refunds: { create: refundsCreate },
  }));
});

const request = require("supertest");
const app = require("../app");
const stripeInstance = require("stripe")();
const { createAccountAndToken } = require("./helpers");
const Film = require("../models/Film");
const Venue = require("../models/Venue");
const Screening = require("../models/Screening");
const Reservation = require("../models/Reservation");

const intentIdFromSecret = (clientSecret) => clientSecret.split("_secret")[0];

const setupScreening = async (capacity = 5) => {
  const { account: vendor } = await createAccountAndToken({ role: "vendor" });
  const venue = await Venue.create({
    venueName: "Test Cinema",
    location: "Somewhere",
    contactNumber: "123",
    contactEmail: "cinema@test.com",
    managedBy: vendor._id,
    approved: true,
  });
  const film = await Film.create({
    name: "Race Condition: The Movie",
    synopsis: "Two threads walk into a bar.",
    runtime: 100,
    category: "Thriller",
    language: "English",
    launchDate: "2026-01-01",
    coverImage: "https://example.com/poster.jpg",
  });
  const screening = await Screening.create({
    label: "Evening Show",
    screeningDate: "2026-02-01",
    startTime: "19:00",
    film: film._id,
    venue: venue._id,
    pricePerSeat: 200,
    capacity,
  });
  return screening;
};

describe("Booking flow", () => {
  test("create-intent computes the amount server-side from the screening price", async () => {
    const screening = await setupScreening();
    const { token } = await createAccountAndToken({ role: "customer" });

    const res = await request(app)
      .post("/api/reservations/create-intent")
      .set("Authorization", `Bearer ${token}`)
      .send({ screening: screening._id.toString(), seatNumbers: [1, 2] });

    expect(res.status).toBe(200);
    // 2 seats * 200 * 100 cents, whatever the client sends
    expect(res.body.data.amount).toBe(40000);
  });

  test("booking with a succeeded PaymentIntent reserves the seats", async () => {
    const screening = await setupScreening();
    const { token, account } = await createAccountAndToken({ role: "customer" });

    const intentRes = await request(app)
      .post("/api/reservations/create-intent")
      .set("Authorization", `Bearer ${token}`)
      .send({ screening: screening._id.toString(), seatNumbers: [1, 2] });
    const paymentIntentId = intentIdFromSecret(intentRes.body.data.clientSecret);

    const bookRes = await request(app)
      .post("/api/reservations/book")
      .set("Authorization", `Bearer ${token}`)
      .send({ screening: screening._id.toString(), paymentIntentId });

    expect(bookRes.status).toBe(201);
    const updated = await Screening.findById(screening._id);
    expect(updated.reservedSeats.sort()).toEqual([1, 2]);

    const reservation = await Reservation.findOne({ customer: account._id });
    expect(reservation.paymentId).toBe(paymentIntentId);
  });

  test("the same PaymentIntent cannot be used to book twice", async () => {
    const screening = await setupScreening();
    const { token } = await createAccountAndToken({ role: "customer" });

    const intentRes = await request(app)
      .post("/api/reservations/create-intent")
      .set("Authorization", `Bearer ${token}`)
      .send({ screening: screening._id.toString(), seatNumbers: [3] });
    const paymentIntentId = intentIdFromSecret(intentRes.body.data.clientSecret);

    const first = await request(app)
      .post("/api/reservations/book")
      .set("Authorization", `Bearer ${token}`)
      .send({ screening: screening._id.toString(), paymentIntentId });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/api/reservations/book")
      .set("Authorization", `Bearer ${token}`)
      .send({ screening: screening._id.toString(), paymentIntentId });
    expect(second.status).toBe(409);
  });

  test("two concurrent bookings for an overlapping seat cannot both succeed (race condition fix)", async () => {
    const screening = await setupScreening(10);
    const { token: tokenA } = await createAccountAndToken({ role: "customer" });
    const { token: tokenB } = await createAccountAndToken({ role: "customer" });

    const intentA = await request(app)
      .post("/api/reservations/create-intent")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ screening: screening._id.toString(), seatNumbers: [7, 8] });
    const intentB = await request(app)
      .post("/api/reservations/create-intent")
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ screening: screening._id.toString(), seatNumbers: [8, 9] });

    const paymentIntentIdA = intentIdFromSecret(intentA.body.data.clientSecret);
    const paymentIntentIdB = intentIdFromSecret(intentB.body.data.clientSecret);

    const [resA, resB] = await Promise.all([
      request(app)
        .post("/api/reservations/book")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({ screening: screening._id.toString(), paymentIntentId: paymentIntentIdA }),
      request(app)
        .post("/api/reservations/book")
        .set("Authorization", `Bearer ${tokenB}`)
        .send({ screening: screening._id.toString(), paymentIntentId: paymentIntentIdB }),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([201, 409]);

    const updated = await Screening.findById(screening._id);
    // contested seat should show up exactly once
    expect(updated.reservedSeats.filter((seat) => seat === 8)).toHaveLength(1);

    const loserPaymentIntentId = resA.status === 409 ? paymentIntentIdA : paymentIntentIdB;
    expect(stripeInstance.refunds.create).toHaveBeenCalledWith({ payment_intent: loserPaymentIntentId });
  });

  test("rejects booking seats outside the screening's capacity", async () => {
    const screening = await setupScreening(3);
    const { token } = await createAccountAndToken({ role: "customer" });

    const res = await request(app)
      .post("/api/reservations/create-intent")
      .set("Authorization", `Bearer ${token}`)
      .send({ screening: screening._id.toString(), seatNumbers: [99] });
    expect(res.status).toBe(400);
  });
});
