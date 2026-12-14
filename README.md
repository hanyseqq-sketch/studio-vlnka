# Studio Vlnka

Bilingual hair salon website starter for a fictional salon in Brno. It includes a services catalogue, stylist profiles, live slot availability, appointment requests, an admin area, SQLite persistence and Render Docker configuration.

## Run locally

Requires Node.js 24 or newer.

```sh
npm ci
cp .env.example .env
# Set ADMIN_EMAIL and ADMIN_PASSWORD in .env
npm run dev
```

Open <http://localhost:5173>. The API runs on <http://localhost:5174>.

## Commands

```sh
npm run dev        # API and Vite development servers
npm run typecheck  # TypeScript validation
npm run build      # Typecheck and production frontend build
npm test           # API and pricing tests
npm start          # Production server
```

## Features

- Czech and English public site
- Salon services with prices and duration, stylist profiles and schedules
- Availability lookup and appointment request flow
- Admin area for salon services, stylists, schedules, appointments, messages and settings
- Express API, SQLite database, input validation, session authentication, CSRF protection and rate limits
- Dockerfile and Render Blueprint configuration

## Configure before using with customers

This project is a starter/demo, not a configured real business. Replace sample salon names, staff, service prices, contact details, opening hours, reviews, legal copy and illustrations. Set secure admin credentials in the hosting environment; never commit `.env`. Appointment requests are stored in the database, but the demo does not email confirmations or take payment. Add and verify those integrations before relying on bookings in production.

Render reads `render.yaml` and builds the included Dockerfile. The free instance uses temporary disk unless persistent storage is added; SQLite records can be lost when the service restarts or redeploys.

## Layout

- `src/` — React salon website and admin interface
- `server/` — Express API, salon schema/seed, authentication and scheduling
- `public/` — static assets
- `tests/` — API and pricing checks
- `docs/` — deployment notes and screenshots
- `docs/CONTINUATION.md` — stav projektu a jak pokračovat bez původního chatu
