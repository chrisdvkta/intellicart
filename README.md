# IntelliCart

IntelliCart is a full-stack e-commerce storefront for customers and administrators. It includes catalog browsing, inventory management, per-user carts, checkout, order tracking, Stripe payments, and content-based product recommendations.

**Screenshot placeholder:** Add a storefront screenshot or GIF to `docs/intellicart-preview.png`.

## Features

- User registration/login and JWT-protected API routes
- Product catalog with search and category filtering
- Shopping cart, stock checks, and checkout
- Cash-on-delivery and Stripe card payment flows
- Customer order history and admin order status management
- Category and product administration
- TF-IDF/cosine-similarity product recommendations

## Tech stack

- **Frontend:** Next.js 15, React 19, Tailwind CSS, TypeScript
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

## Configuration

Copy the environment templates and replace placeholder values. Never commit real credentials.

Required backend settings:

- `DATABASE_URL`
- `SECRET_KEY`

Optional integrations:

- Google OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`
- Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- Frontend Stripe Elements: `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

## Tests

```bash
cd backend
uv sync --group dev
uv run pytest -q

cd ../frontend
npm install
npm run lint
npm run build
```
