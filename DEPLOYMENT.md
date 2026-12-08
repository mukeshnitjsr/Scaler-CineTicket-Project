# Deployment

Backend on Render, frontend on Netlify.

## Backend (Render)

1. New > Blueprint, pick this repo. It uses `backend/render.yaml`.
2. Fill in the env vars marked `sync: false`: `MONGO_URI`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `FRONTEND_URL`, `SMTP_*`, `SENDER_EMAIL`.
3. You won't have the Netlify URL yet, so put a placeholder in `FRONTEND_URL` and fix it after the frontend is up.

## Frontend (Netlify)

1. Import the repo with base directory `frontend` (`netlify.toml` has the rest).
2. Set `REACT_APP_API_URL` to the Render URL and `REACT_APP_STRIPE_PUBLIC_KEY` to your publishable key.
3. Copy the Netlify URL back into `FRONTEND_URL` on Render. CORS only allows that one origin, so a wrong value means every request fails.

## Stripe webhook

Add an endpoint `https://<render-url>/api/reservations/webhook` in the Stripe dashboard for `payment_intent.succeeded` and `payment_intent.payment_failed`, and put its signing secret in `STRIPE_WEBHOOK_SECRET`.

For local testing:

```bash
stripe listen --forward-to localhost:8080/api/reservations/webhook
```

## Check it works

- `GET /api/films` on the Render URL returns `success: true`
- Make a test booking with card `4242 4242 4242 4242`
