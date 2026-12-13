# Nasazení a předání — Primavera Hostel

## 1. Požadavky

- Node.js 24+ (projekt používá `node:sqlite`)
- Trvalé úložiště pro SQLite soubor (`DB_PATH`)
- HTTPS na produkční doméně
- Proces manager (systemd/PM2/Docker) a reverse proxy (Nginx/Caddy)

## 2. Konfigurace

1. Zkopírujte `.env.example` do `.env`.
2. Nastavte minimálně:
   - `NODE_ENV=production`
   - `PORT=5174` (nebo port za reverse proxy)
   - `DB_PATH=/var/lib/primavera-hostel/primavera-hostel.db`
   - `ALLOWED_ORIGIN=https://vase-domena.cz`
   - `ADMIN_EMAIL` a `ADMIN_PASSWORD` (silné heslo, před prvním startem)
3. Zkontrolujte `CURRENCY_RATE_CZK` a další demo hodnoty v Admin > Nastavení.

## 3. Build a spuštění

```bash
npm ci
npm run build
npm run typecheck
npm test
NODE_ENV=production npm start
```

Server v produkci servíruje `dist/` i API na stejném portu.

## 4. Reverse proxy (příklad)

- Proxy `/` na `http://127.0.0.1:5174`
- Zapněte HTTPS, HSTS na úrovni proxy.
- Nastavte `ALLOWED_ORIGIN` na veřejnou URL.
- Pokud je za proxy, zajistěte předání `X-Forwarded-Proto`/hostingu podle infrastruktury.

## 5. Databáze a zálohy

- SQLite soubor je v `DB_PATH`. Zálohujte soubor + WAL/SHM soubory při konzistentní záloze.
- Před aktualizací proveďte zálohu DB.
- Migrace jsou v kódu jednoduché (`CREATE TABLE IF NOT EXISTS` + seed); pro větší změny přidejte formální migrace.

## 6. Bezpečnostní checklist před ostrým provozem

- Změnit demo admin heslo / vytvořit vlastní admin účet.
- Nastavit silné `ALLOWED_ORIGIN`.
- Zapnout HTTPS.
- Přidat e-mail doručení rezervací/kontaktů (teď se jen ukládají).
- Přidat skutečný platební proces pouze přes ověřeného providera; jasně oddělit demo/ostrý režim.
- Nahradit ilustrační fotografie skutečnými fotografiemi s právy.
- Nahradit vzorové právní texty právně revidovanými dokumenty.
- Přidat monitoring, logování, alerty a zálohování.
- Zvážit externí DB při vyšší zátěži / více instancích.

## 7. Co je demo vs. ostré

| Oblast | Stav |
|---|---|
| Rezervace | Demo záznam v DB, žádná platba, žádné potvrzení e-mailem |
| Recenze | Ilustrační, ručně spravované v adminu |
| Fotky | Ilustrační/licencované, ne skutečný objekt |
| Newsletter/kontakt | Ukládá se lokálně, neposílá e-mail |
| Ceny | Počítají se z DB sazeb; CZK kurz je ruční nastavení |

## 8. Provozní náklady (orientačně)

- Doména: ~200–400 Kč/rok.
- Malý VPS/hosting pro Node app: ~150–500 Kč/měsíc podle providera.
- E-mail/transakční služba (volitelné): dle providera.
- Platební brána (volitelné, ostrý provoz): poplatky dle providera + implementace.
- Údržba/obsah: dle rozsahu.

Tyto částky jsou orientační; závisí na zvoleném poskytovateli.
