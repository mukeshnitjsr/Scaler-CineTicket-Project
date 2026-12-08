# CineTicket

Movie ticket booking app I built with the MERN stack. Browse films, pick a screening, choose seats and pay with Stripe.

Three kinds of users: customers book tickets, vendors manage their cinema venues and screenings, admins manage films and approve venues.

## Stack

- Frontend: React, Redux Toolkit, Ant Design
- Backend: Node, Express, MongoDB (Mongoose)
- Auth: JWT + bcrypt
- Payments: Stripe PaymentIntents
- Email: Nodemailer (OTP for password reset, booking confirmation)
- Tests: Jest, Supertest, mongodb-memory-server

## Running it locally

You need Node 18+, a MongoDB database and a Stripe test account.

```bash
cd backend
npm install
cp .env.example .env    # fill in the values
npm run dev
```

In another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

Frontend runs on http://localhost:3000, API on http://localhost:8080.

## Tests

```bash
cd backend
npm test
```

They use an in-memory MongoDB and a mocked Stripe, so no real keys needed. One of them books the same seat twice at once and checks only one booking goes through.

## Notes

- Seat price is always calculated on the server, never taken from the client.
- Seats are booked with a single atomic update, so two people can't get the same seat. If someone pays and the seat is gone, they get refunded automatically.
- Nobody can sign up as admin from the public signup route.
- Vendors can only edit their own venues and screenings, and can't approve their own venue.

## Main API routes

- `/api/auth` signup, signin, profile, forgot/reset password
- `/api/films` list and detail are public, changes are admin only
- `/api/venues` vendors manage their own, admin approves
- `/api/screenings` vendors create and edit, anyone can read
- `/api/reservations` create-intent, book, my-bookings, and the Stripe webhook

## Deploying

Backend on Render, frontend on Netlify. See [DEPLOYMENT.md](./DEPLOYMENT.md).
