# Co bude veřejné a jak to nasadit zdarma / levně

## Co bude veřejné, pokud to nahrajeme na GitHub

**Veřejné (pokud bude repo public):**
- Zdrojový kód aplikace (`src/`, `server/`, `tests/`, konfigurace).
- README, deployment návody, screenshoty v `docs/screenshots/`.
- Ilustrační obrázky v `public/images/` a jejich licence/credits.
- Demo texty, seed data, struktura databáze.

**Nesmí být veřejné / není v repu:**
- `.env` (tajemství, hesla, originy) — je v `.gitignore`.
- `data/*.db`, `*.db-*` — SQLite databáze s daty — v `.gitignore`.
- `.admin-credentials`, logy, `node_modules`, `dist`.

**Rizika, na která si dát pozor:**
- Nikdy necommitovat produkční `ADMIN_PASSWORD`, tokeny, API klíče.
- Demo admin heslo je v kódu jen jako seed fallback pro lokální demo; před ostrým nasazením nastavit `ADMIN_EMAIL/ADMIN_PASSWORD` přes env.
- SQLite DB musí být na persistent disku; bez něj se data po restartu ztratí.

## Bezplatné/levné možnosti hostingu (pro tuto appku)

Tahle appka je **Node.js server + SQLite soubor**. Pro trvalá data by potřebovala persistent disk; na Render Free ho ale není.

| Možnost | Cena | SQLite persistent disk | Hodí se | Poznámka |
|---|---:|---:|---|---|
| Render Free web service | 0 Kč | Ne (ephemeral FS) | testovací demo | Nejjednodušší veřejný odkaz. Může usnout; SQLite data se mohou ztratit po restartu/spánku/novém nasazení. |
| Render Starter + disk | placené | Ano | trvalejší MVP | **Nevolit bez výslovného souhlasu – placené.** |
| Fly.io / Railway / Koyeb | různé limity | většinou volume/omezení | pokročilejší | Složitější nastavení, limity se mění. |
| Malý VPS | ~150–300 Kč/měs | Ano | stabilní provoz | Vyžaduje správu serveru. |

**Doporučení pro teď:** Render Free jako **TESTOVACÍ DEMO**. Musí být jasně vidět, že rezervace nejsou skutečné a data se mohou smazat. Pro trvalé ukládání by byla potřeba placená persistent storage nebo bezplatná managed DB (Supabase/Turso) a úprava kódu.

## Co jsem připravil

- `Dockerfile` — produkční image, běží jako non-root, data v `./data` uvnitř app (na Render Free dočasné).
- `.dockerignore`
- `render.yaml` — Render **Free** web service (bez disku, bez placeného plánu).
- `ALLOWED_ORIGIN` podpora v serveru pro produkční origin kontrolu.
- `.env.example` doplněn o `ALLOWED_ORIGIN`.

## Co bude potřeba před zveřejněním

1. Vybrat hosting: pro 0 Kč Render Free (s dočasným SQLite).
2. Nastavit env: `NODE_ENV=production`, `COOKIE_SECURE=1`, `TRUST_PROXY=1`, `DB_PATH=./data/primavera-hostel.db`, `ALLOWED_ORIGIN=https://...`, silné `ADMIN_EMAIL/ADMIN_PASSWORD`.
3. Nepřidávat disk ani placený plán.
4. Po nasazení zkontrolovat demo banner, booking, obsazenost termínů, admin.
5. Neříkat, že jde o skutečné rezervace/platby/ověřené recenze. Nepoužívat skutečné osobní údaje.
