# Automatické vizuální QA

Playwright testy běží proti produkčnímu buildu obsluhovanému Express serverem.
V tomto sandboxu (Alpine/musl) se browser nespustí, proto jsou určené pro CI
na `ubuntu-latest` nebo pro počítač s funkčním Chrome/Chromium.

## Co se testuje

- Homepage: hero, průchod celou stránkou, full-page screenshot.
- Navigace: každý interní odkaz vrací odpověď < 400.
- Rezervace: formulář se vyplní, ale nikdy se neodešle.
- Layout: žádné horizontální přetékání na veřejných stránkách.
- Obrázky: žádný rozbitý zdroj po proscrollování.
- Konzole, JavaScript a síťové chyby.
- `prefers-reduced-motion`: obsah nesmí zůstat skrytý.

Testy se opakují pro čtyři rozlišení: 1920×1080, 1440×900, 768×1024 a 390×844.
Screenshoty se ukládají do `test-results/screenshots/`, HTML report do
`playwright-report/`.

## Spuštění

V CI (doporučeno):

```sh
npm ci
npm run build
npm test
npx playwright install --with-deps chromium
npx playwright test
```

Ručně lze workflow spustit v GitHub Actions přes „Run workflow“.

## Workflow

Workflow `.github/workflows/qa.yml` obsahuje dva joby: `visual-qa`
(build, unit testy, Playwright, artefakty) a `lighthouse` (lab audit
výkonu, přístupnosti, best practices a SEO). Lighthouse měří lab hodnoty,
ne terénní Core Web Vitals.

GitHub odmítne push workflow souboru, pokud přihlášený token nemá scope
`workflow`. V takovém případě je potřeba `gh auth refresh -s workflow`,
nebo soubor nahrát přes webové rozhraní GitHubu.

## Omezení

Screenshoty jsou výstup pro vizuální kontrolu. Hlavní agent v tomto
prostředí obrázky nevidí, takže vizuální hodnocení musí provést uživatel
nebo model s obrazovým vstupem – bez toho se nesmí tvrdit, že vizuální
kontrola proběhla.
