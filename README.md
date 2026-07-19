# Meridian Commerce

General-purpose ecommerce platform designed to adapt to apparel, home, electronics, specialty retail, or B2B catalog use cases.

## Stack

| Layer | Technology |
| --- | --- |
| Storefront | Next.js (App Router) + React + TypeScript + Tailwind CSS v4 |
| API | Python FastAPI + SQLAlchemy + Pydantic + JWT |
| Database | SQLite by default (swap `DATABASE_URL` for Postgres in production) |

## Features

- Catalog with categories, search, sort, featured products, and soft deletes
- Auth (register / login) with customer and admin roles
- Cart, tax, flat-rate shipping with free-shipping threshold
- Checkout with saved addresses or free-form shipping address
- Orders, reviews, wishlist
- Admin dashboard: stats, order status updates, quick product create
- Dark mode + professional teal / warm-neutral theme (not the default purple)

## Architecture notes (scalability & extension)

- **Layered API**: `core` (config/security), `models`, `schemas`, `api/v1` routers — add new domains as new routers without touching existing ones
- **Config-driven**: shipping, tax, CORS, and DB URL live in settings / env
- **Auth boundary**: JWT bearer dependency; protect new endpoints with `get_current_user` / `require_admin`
- **Checkout boundary**: payment is simulated as paid — replace that step with Stripe/Razorpay without changing cart math
- **DB swap**: change `DATABASE_URL` to `postgresql+psycopg://...` for production scale-out

## Theme

Inspired by 2026 ecommerce color guidance (transformative teal, Cloud Dancer warm off-white, persimmon CTA accent). Toggle dark mode from the navbar.

## Quick start

### 1. Backend

```bash
cd backend
python -m venv .venv

# Windows
.\.venv\Scripts\activate
# macOS / Linux
# source .venv/bin/activate

pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

API docs: http://127.0.0.1:8000/docs  
Health: http://127.0.0.1:8000/health

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Storefront: http://localhost:3000

Optional env (`frontend/.env.local`):

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
```

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@meridian.test | admin12345 |
| Customer | customer@meridian.test | customer123 |

## Project layout

```
backend/
  app/
    api/v1/     # versioned HTTP routers
    core/       # settings + security
    db/         # engine / session
    models/     # SQLAlchemy models
    schemas/    # Pydantic DTOs
    seed.py
    main.py
frontend/
  src/
    app/        # Next.js routes
    components/
    lib/        # api client, auth, theme
```

## Production checklist

1. Set a strong `SECRET_KEY` and Postgres `DATABASE_URL`
2. Restrict `CORS_ORIGINS`
3. Integrate a real payment provider in `orders.checkout`
4. Add migrations (Alembic) before shipping schema changes
5. Put the API behind a reverse proxy and run multiple Uvicorn workers
