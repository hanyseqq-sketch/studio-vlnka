# Pokračování projektu bez dat z chatu

Tento dokument shrnuje stav projektu, aby se dalo pokračovat z čistého klonu
GitHub repozitáře, bez potřeby původní konverzace.

## Kde projekt žije

- Repozitář: `https://github.com/hanyseqq-sketch/studio-vlnka`
- Produkční větev: `main` (aktuálně commit `8cd7530`)
- Nasazení: Render, služba `studio-vlnka`, viz `render.yaml`
- Veřejná adresa: `https://studio-vlnka-1.onrender.com/`
- Render nasazuje automaticky po každém pushi do `main`.

## Větve v repozitáři

| Větev | Význam |
|---|---|
| `main` | Produkční projekt, který běží na Renderu. Zdroj pravdy. |
| `team/cinematic-wip` | Neověřená práce týmových agentů z paralelní kopie projektu (Lenis, cinematic komponenty, přepsané styly a i18n). NEBYLA sloučena do `main`, nemusí se buildit a nemá schválené fotografie. Zachována jen pro předání, aby se nic neztratilo. |

Při pokračování vycházej z `main`; `team/cinematic-wip` ber jen jako
inspiraci a po částech ji ověřuj.

Zdroj pravdy je repozitář. Lokální složka v chatu je jen pracovní kopie.

## Co to je

Bilingvní (CS/EN) web kadeřnického salonu Studio Vlnka v Brně: služby,
kadeřníci, rezervace termínů, galerie/inspirace, kontakt a administrace.
Nejde o skutečný provozní systém salonu — rezervace jsou demo záznamy do DB.

## Technický základ

- React 19 + Vite 7 + TypeScript
- Tailwind CSS 4 utilities a vlastní design systém v `src/styles.css`
- Express 4 API + SQLite (`node:sqlite`) v `server/`
- Administrace pod `src/admin/`
- Start v produkci: `npm start` (`tsx server/index.ts`)

Hlavní složky:

- `src/` — veřejný web, komponenty, design systém, i18n, admin
- `server/` — API, schéma a seed databáze, autentizace, rezervace
- `public/images/` — licencované fotografie a podklady
- `tests/` — API a cenové testy (Vitest)
- `docs/` — nasazení a tento handoff

## Vizuální směr

Tmavý prémiový salon: hluboká černá/antracit (`#0a0a0d`), teplá tmavá hnědá,
střídmé zlaté akcenty (`#d4b473`), krémová typografie. Fonty Fraunces
(display) a Inter (text). Fotografie jsou ilustrační studio snímky
(`public/images/studio-*.webp`), žádné AI ilustrace ani cizí weby.

Klíčové soubory designu:

- `src/styles.css` — tokeny a všechny komponenty
- `src/pages/Home.tsx` — homepage
- `src/components/HeroHeadline.tsx` + `src/lib/looks.ts` — hero animace
  (najetí na slova přesouvá náhled, na dotyku swipe strip)
- `src/lib/i18n.tsx` — překlady
- `src/pages/Gallery.tsx` — inspirace
- `src/pages/Booking.tsx` a `server/` — rezervace

## Lokální spuštění

```bash
npm ci
cp .env.example .env
# v .env nastavit ADMIN_EMAIL a ADMIN_PASSWORD
npm run dev
```

Web na `http://localhost:5173`, API na `http://localhost:5174`.

Ověření před commitem:

```bash
npm run build   # typecheck + produkční build
npm test        # API a cenové testy
npm run test:e2e  # Playwright – jen na stroji s funkčním browserem/CI
```

Playwright se v tomto sandboxu (Alpine/musl) nespustí. Testy a workflow
jsou připravené pro GitHub Actions – podrobnosti v `docs/QA-AUTOMATION.md`.

## Co není v repu

- `.env` — tajemství (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ALLOWED_ORIGIN`, …)
- `data/*.db` — SQLite databáze rezervací, zpráv a nastavení
- `node_modules/`, `dist/`

Na Renderu je potřeba znovu nastavit proměnné prostředí (viz `render.yaml`).
Render Free má dočasný disk: SQLite data se po restartu nebo novém nasazení
mohou ztratit. Pro trvalá data je potřeba persistent disk nebo externí DB.

## Známé nedodělky (stav k tomuto zápisu)

- V `src/lib/i18n.tsx` zůstávají nepoužívané hostelové překladové klíče
  (Primavera Hostel, Eixample, Barcelona) po odstraněných hotelových
  stránkách. Veřejné stránky je nezobrazují, ale je vhodné je dočistit.
- Server stále obsahuje starší API pro „rooms“ a administraci pokojů,
  i když veřejný frontend už tyto stránky nemá.
- Screenshoty v `docs/screenshots/` jsou ze staršího designu.
- Rezervace neposílají e-maily a neberou platby; recenze a fotky jsou
  ilustrační.
- `render.yaml` a Dockerfile počítají s Render Free bez persistentního disku.
- `server/db.ts` seeduje obrázky `/images/service-*.svg` a
  `/images/stylist-*.svg`, které v `public/images/` neexistují (404). Buď je
  doplnit, nebo seed přemapovat na existující fotografie.
- GitHub Actions workflow pro QA je připravený lokálně, ale do repa ho zatím
  nelze pushnout bez tokenu se scope `workflow`. Postup je v
  `docs/QA-AUTOMATION.md`.

## Poslední stav (14. 12. 2026)

- Build prošel, 9 Vitest testů prošlo opakovaně.
- Fotografie jsou WebP (`public/images` ~516 kB místo původních 3,2 MB).
- Hlavní JS bundle je rozdělený na route chunky (počáteční ~114,5 kB gzip).
- Mrtvé hotelové stránky a komponenty byly odstraněny.
- Playwright QA: 36 scénářů ve čtyřech rozlišeních je připraveno, ale
  nespouštělo se zde; ověřeno jen rozpoznání testů (`--list`).

## Sestavení, nástroje a tým

Podrobný popis buildu, nástrojů, týmového uspořádání a stavu jednotlivých nástrojů je v [`docs/TOOLING-AND-BUILD.md`](TOOLING-AND-BUILD.md).

## Jak pokračovat

1. `git clone https://github.com/hanyseqq-sketch/studio-vlnka`
2. `npm ci`, nastavit `.env`, `npm run dev`
3. Po změnách `npm run build && npm test`, potom commit a push do `main`
4. Render nasadí novou verzi automaticky; u služby lze spustit i ruční deploy.
