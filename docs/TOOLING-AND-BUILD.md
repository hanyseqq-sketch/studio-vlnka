# Sestavení, nástroje a tým

Tento dokument popisuje, jak se web sestavuje, jaké nástroje projekt používá,
jak je postavený design tým a co v tomto prostředí skutečně funguje.

## 1. Rychlý start

```sh
npm ci
cp .env.example .env      # doplnit ADMIN_EMAIL a ADMIN_PASSWORD
npm run dev              # Vite 5173 + Express API 5174
```

Produkční ověření:

```sh
npm run build            # tsc --noEmit + vite build
npm test                 # Vitest (9 testů)
npm run test:e2e         # Playwright – jen v CI / s funkčním browserem
```

## 2. Jak se web sestavuje

| Krok | Příkaz | Co dělá |
|---|---|---|
| Instalace | `npm ci` | instaluje přesně podle `package-lock.json` |
| Vývoj | `npm run dev` | současně API (`tsx watch server/index.ts`) a Vite |
| Kontrola typů | `npm run typecheck` | `tsc -p tsconfig.json --noEmit` |
| Produkční build | `npm run build` | typecheck + `vite build` do `dist/` |
| Start | `npm start` | `NODE_ENV=production tsx server/index.ts`, servíruje `dist/` i API na jednom portu |
| Unit/API testy | `npm test` | Vitest + supertest nad izolovanou SQLite |
| Browser QA | `npm run test:e2e` | Playwright, 36 scénářů ve 4 rozlišeních |
| Kontejner | `docker build -t studio-vlnka .` | multi-stage `node:24-bookworm-slim` |

Produkce: Render Free (Docker), konfigurace v `render.yaml`, health check
`/api/health`, port `5174`. Push do `main` spustí automatický deploy.

Povinné proměnné prostředí na Renderu: `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
`ALLOWED_ORIGIN` (veřejná doména), `COOKIE_SECURE=1`, `TRUST_PROXY=1`,
`DB_PATH=./data/studio-vlnka.db`. Render Free nemá persistentní disk, takže
SQLite data mohou po restartu zmizet.

## 3. Nástroje a verze

- Node 24 (Dockerfile i CI), npm 11
- React 19.3, React Router 7.18, Vite 7.3, TypeScript 5.9
- Tailwind CSS 4.3 + vlastní design systém v `src/styles.css`
- Express 4.22, helmet, express-rate-limit, Zod 4.6, SQLite přes `node:sqlite`
- Motion 14.14 (`motion/react`) a GSAP 3.15 + ScrollTrigger
- Lucide ikony, Radix primitivy (dialog, label, separator, slot)
- Fonty Fraunces a Inter (`@fontsource-variable`, licence OFL)
- Testy: Vitest 3.2, supertest, @playwright/test 1.65
- `tsx` pro běh TypeScript serveru v produkci

Všechny závislosti jsou zdarma a open source (MIT/Apache/ISC/OFL nebo
standardní GSAP licence). Projekt nepoužívá placené API ani služby.

## 4. Tým design studia

Vedoucí: **DESIGN DIRECTOR** (koordinátor, schvaluje fáze a sloučuje výstupy).

Role: Creative Director, UX Architect, UI Designer, Brand & Art Director,
Motion Designer, Frontend Implementation Specialist, Design QA Auditor,
Conversion & Copywriting Specialist.

```text
design-studio/
├── README.md          # jak studio používat
├── WORKFLOW.md        # 7 fází: analýza → strategie → design → implementace → kontrola → opravy → schválení
├── TOOLING-AUDIT.md   # audit OSS nástrojů, licencí a kompatibility
├── asset-manifest.md
├── roles/             # instrukce pro DESIGN DIRECTORa a 8 specialistů
└── templates/         # project-brief, handoff, qa-report
```

Pravidla: každý změněný soubor má jednoho vlastníka, QA kontroluje nezávisle,
specialisté pracují ve svých složkách a výsledky předávají DESIGN DIRECTORovi
přes šablonu `design-studio/templates/handoff.md`. Tým se svolává nástrojem
`phone_team` (v Buddy chatu), mění `phone_team_change`.

## 5. Co v tomto prostředí funguje

| Nástroj | Stav | Poznámka |
|---|---|---|
| Linux shell, git, gh, npm | funguje | gh token má scopes `gist`, `read:org`, `repo`; chybí `workflow` |
| Context7 MCP | funguje | nainstalovaný a připojený |
| GSAP + ScrollTrigger | funguje | používané v `CinematicScroll.tsx` |
| Motion | funguje | ambientní pozadí, textové efekty |
| `cwebp` | funguje | fotky převedeny na WebP |
| SQLite (`node:sqlite`) | funguje | server i testy |
| Playwright – balíček a testy | funguje | 36 testů rozpoznáno |
| Playwright – browser | nejde | stažený Chrome je glibc build, prostředí je Alpine/musl |
| Lighthouse, PageSpeed, DevTools | nejde | vyžadují Chrome; možné až v CI |
| Docker / Podman | nejde | není dostupný v sandboxu |
| Three.js | používá ho homepage | pouze hero pokoj; lazy route chunk, fallback fotografie pro prohlížeč bez WebGL |
| Lenis | neinstalováno v `main` | jen v neověřené větvi `team/cinematic-wip` |
| Magic UI / React Bits | neinstalováno | nejsou npm balíčky; pod názvy na npm jsou jiné projekty |
| Vizuální kontrola screenshotů agentem | nejde | agent nevidí obrázky; screenshoty hodnotí uživatel nebo vizuální model |
| Render deploy | funguje | push do `main`; dashboard je jen pro uživatele |

## 6. Ověřené vs. neověřené

Ověřené: `npm run build` prošel, 9 Vitest testů prošlo opakovaně, veřejný
`/api/health` na Renderu odpovídá, Playwright testy jsou správně rozpoznané.

Neověřené: samotné Playwright scénáře se zde nikdy nespustily (chybí browser);
Lighthouse a Core Web Vitals nebyly měřeny; větev `team/cinematic-wip`
nemá potvrzený build ani vizuální kontrolu.

## 7. Zálohy

- GitHub `hanyseqq-sketch/studio-vlnka`: `main` (produkce) a
  `team/cinematic-wip` (neověřená práce týmu).
- Offline archiv v telefonu: `Downloads/Buddy/` obsahuje projekt včetně
  git historie a studia, bez `node_modules`, `dist`, databáze a `.env`.
