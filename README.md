# IntelliCart

IntelliCart is a full-stack e-commerce storefront for customers and administrators. It includes catalog browsing, inventory management, per-user carts, checkout, order tracking, Stripe payments, and content-based product recommendations.

![IntelliCart storefront preview](docs/intellicart-preview.png)

## Features

- User registration/login and JWT-protected API routes
- Product catalog with search and category filtering
- Shopping cart, stock checks, and checkout
- Cash-on-delivery and Stripe card payment flows
- Customer order history and admin order status management
- Category and product administration
- Row-locked, single-transaction checkout (no overselling under concurrent orders)
- TF-IDF/cosine-similarity product recommendations

## Tech stack

- **Frontend:** Next.js 16 (Node.js 20.9+), React 19, Tailwind CSS v4, TypeScript, [ReactBits](https://reactbits.dev), GSAP, Motion
- **Backend:** FastAPI, SQLModel/SQLAlchemy, PostgreSQL, Pydantic
- **Payments:** Stripe
- **Local services:** Docker Compose

## Quick start

### Backend

```bash
cd backend
cp .env.example .env
uv sync
uv run fastapi dev --host 0.0.0.0 --port 8000
```

For PostgreSQL through Docker:

```bash
cd backend
docker compose up --build
```

The API docs are available at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy on Vercel

Import the repository as one Vercel project. The root `vercel.json` configures
the `frontend` and `backend` services. The frontend is public; `/api/*` requests
are handled by its API proxy and forwarded to the internal backend through the
`INTELLICART_BACKEND_URL` service binding. Do not set that binding variable
manually.

Configure these variables for the backend service in Vercel:

- `DATABASE_URL` (PostgreSQL URL)
- `SECRET_KEY` (at least 32 characters)
- `CORS_ORIGINS` (the deployed site origin)
- `ENVIRONMENT=production`

Use `.env.vercel.example` as a template; fill the values in Vercel's
environment settings, not in a committed `.env` file. `INTELLICART_BACKEND_URL`
is supplied by the service binding and must not be configured manually.

Set optional Google OAuth and Stripe variables only when those integrations
are configured. For local development, copy `frontend/.env.example` to
`frontend/.env.local`; it points the frontend directly to the local API.

## Configuration

Copy the environment templates and replace placeholder values. Never commit real credentials.

Required backend settings:

- `DATABASE_URL`
- `SECRET_KEY` (generate with `python -c 'import secrets; print(secrets.token_urlsafe(48))'`)
- `CORS_ORIGINS` (comma-separated exact frontend origins)
- `ENVIRONMENT=production` when serving production HTTPS traffic

Optional integrations:

- Google OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`
  (on Vercel: `https://<site>/api/v1/auth/google/callback`), and optionally `FRONTEND_URL`
  for where to land after sign-in (defaults to the first `CORS_ORIGINS` entry)
- Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- Frontend Stripe Elements: `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

The backend does not create a default administrator account. Configure a unique, strong `ADMIN_EMAIL` and `ADMIN_PASSWORD` only when intentionally bootstrapping one; production secrets should come from a secret manager, not `.env.example`.

For a public demo, use matching Stripe test-mode keys. Before accepting live payments, deploy over HTTPS, configure the Stripe webhook at `/v1/payment/webhook` for payment-intent success, processing, and failure events, and store live keys in your platform's secret manager. Never commit Stripe credentials.

## Tests

```bash
cd backend
uv sync --group dev
uv run pytest -q

# Integration tests run the real API against PostgreSQL (checkout, row locking,
# cancellations, permissions). Use a throwaway database: tables are dropped.
docker run -d --rm -e POSTGRES_PASSWORD=test -e POSTGRES_DB=ic -p 55432:5432 postgres:16
TEST_DATABASE_URL=postgresql://postgres:test@localhost:55432/ic uv run pytest -q

cd ../frontend
npm install
npm run lint
npm run build
```
