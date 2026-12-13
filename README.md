# Primavera Hostel (TESTOVACÍ DEMO)

Testovací demo rezervační web pro fiktivní hostel **Primavera Hostel**. Nejde o skutečný hostel, nejde o Airbnb a nejde o produkční službu. Web nepřijímá platby, neposílá skutečná potvrzení a nemá sbírat skutečné osobní údaje.

> Důležité: na bezplatném hostingu (Render Free) je SQLite úložiště dočasné. Rezervace se mohou po restartu, spánku nebo novém nasazení ztratit.

## Stack

- Frontend: React 19 + TypeScript + Vite + React Router 7
- Backend: Node.js + Express 4 + TypeScript (`node --import tsx`)
- Databáze: SQLite přes vestavěný `node:sqlite` (Node 24)
- Validace: Zod
- Bezpečnost: Helmet, httpOnly session cookie, CSRF token pro admin mutace, rate limiting, same-origin kontrola pro veřejné POST formuláře
- Testy: Vitest + Supertest

## Rychlý start

Požadavky: Node.js 24+.

```bash
npm install
cp .env.example .env
# Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before starting the app.
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5174

## Skripty

```bash
npm run dev        # Vite + API server
npm run typecheck  # TypeScript kontrola
npm test           # Vitest
npm run build      # produkční frontend build
npm start          # produkční server (servíruje dist + API)
```

## Administrátorský účet

Při prvním spuštění nastavte vlastní `ADMIN_EMAIL` a `ADMIN_PASSWORD` v lokálním `.env` nebo v tajných proměnných hostingu. Server se bez nich nespustí. Přihlašovací údaje nezadávejte do zdrojových souborů ani repozitáře; `.env` je ignorovaný Gitem.

## Struktura

- `src/` — veřejný web + admin SPA
- `server/` — Express API, SQLite schéma/seed, auth, pricing
- `public/images/` — optimalizované ilustrační obrázky
- `tests/` — unit/API testy
- `docs/DEPLOYMENT.md` — nasazení a handover
- `docs/screenshots/` — UI screenshoty z kontroly

## Co je demo

- Rezervace se ukládá jako demo záznam (`pending/confirmed/cancelled`), neprobíhá platba.
- Recenze jsou ilustrační a jsou v UI označené.
- Fotografie jsou ilustrační/licencované (viz Credits).
- Kontaktní formulář a newsletter se ukládají lokálně; neposílají e-maily.

## Důležité proměnné prostředí

Viz `.env.example`. Nikdy necommitujte `.env` ani `data/*.db`.


## Bezplatný Render Free

Pro testovací zveřejnění lze použít Render Free Web Service. Funguje veřejná URL a rezervační formulář, ale:
- SQLite data jsou na Free instanci dočasná (mohou zmizet po restartu/spánku/deploy).
- Služba může po neaktivitě usnout.
- Nepoužívejte skutečné osobní údaje.
- Nepřidávejte platby ani placené služby.

Viz `docs/PUBLIC_DEPLOY.md` a `docs/DEPLOYMENT.md`.
