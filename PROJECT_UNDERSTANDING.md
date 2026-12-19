# Project Understanding

## What IntelliCart is
IntelliCart is a full-stack e-commerce storefront for customers and store administrators. It combines a Next.js customer/admin interface with a FastAPI/PostgreSQL backend and Stripe integration.

## Core goals
- User registration and login, including JWT sessions and optional Google OAuth.
- Role-based customer and administrator experiences.
- Product catalog with categories, inventory, search, filtering, and product details.
- Shopping cart with quantity updates and stock validation.
- Checkout with shipping details and cash-on-delivery or Stripe card payment.
- Order history and administrator order-status management.
- Content-based product recommendations for catalog and cart contexts.

## Architecture
- `frontend/`: Next.js 15 App Router, React 19, Tailwind CSS, server actions, and service classes.
- `backend/`: FastAPI, SQLModel/SQLAlchemy async sessions, PostgreSQL, Alembic, JWT, Passlib, and Stripe.
- `backend/docker-compose.yml`: local PostgreSQL and backend services.

## Implemented areas
- Credential registration/login and `/me`.
- Public product and category reads, with admin category mutations and product CRUD.
- Per-user cart CRUD and stock checks.
- Order creation from cart, order history/details, cancellation, and admin status updates.
- COD and Stripe Payment Intent creation plus Stripe webhook handling.
- TF-IDF/cosine-similarity product recommendations.
- Customer, cart, checkout, order, and admin Next.js screens.

## Known boundaries
- The recommendations implementation is content similarity, not collaborative or adaptive ML.
- Search/filtering is limited to unfiltered catalog reads until the planned catalog query improvements are complete.
- Google OAuth and Stripe require external credentials.
- No profile-management or wishlist feature is implemented despite profile/wishlist references in the original scope.
