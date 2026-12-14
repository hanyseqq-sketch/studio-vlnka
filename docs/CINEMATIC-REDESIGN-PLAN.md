# Studio Vlnka — plán filmového redesignu homepage

## Výchozí stav a zdroje

- Produkční základ je větev `main`; pracuje se na lokální větvi `codex/cinematic-homepage`.
- Nasazení je na Renderu: `https://studio-vlnka-1.onrender.com/`. Změny zůstanou lokální, dokud nebude zvlášť schválen push.
- Projekt je React 19 + Vite + TypeScript. Homepage je `src/pages/Home.tsx`; sdílená navigace a layout jsou v `src/components/Header.tsx` a `Layout.tsx`.
- GSAP 3.15 + ScrollTrigger řídí připnutí a průběh scrollu. Po upřesnění uživatele („skutečný 3D prostor, ne dvě fotografie“) je pro otočení pevné kamery zvoleno Three.js; samotný pokoj je jedna propojená 3D scéna.
- Rezervace jsou funkční demo přes `/booking`; služby a stylisté se načítají z API. Je nutné zachovat API, odkazy `/booking?service=…`, přepínač CS/EN, kontakt, galerii a admin.
- Stávající fotografie jsou licencované ilustrační fotografie z Unsplash, nikoliv skutečný interiér ani výsledky Studio Vlnka. To musí zůstat jasné.

### Schválené reference

1. Uživatelský snímek homepage: černý kámen, hluboké stíny, teplé zlato, vysoké obloukové zrcadlo, široký pohled do prostoru, vlevo velká redakční typografie a dobře viditelná rezervace. To určuje první obrazovku a světelnou náladu.
2. Uživatelský snímek loga: zlatý profil vlasů a nůžek, serifový wordmark a decentní slogan. Je to značka pro inspiraci; screenshot z aplikace se nepoužije jako bitmapové logo.
3. [Sqrap — Bizu Beauty Salon](https://www.sqrap.com/designs/bizu-beautysalon.ru.md): jeho posouzení vyzdvihuje full-bleed interiér a překryvný panel; převezme se princip hloubky a hero→galerie, ne červená paleta, text ani screenshot.
4. [Sqrap — Heimat](https://www.sqrap.com/designs/heimat.com.md): inspirace v tlumené teplé fotografii a střídmé navigaci. Sqrap zároveň označuje chybějící headline/brand a rozostřené fotografie za slabinu; Studio Vlnka proto zachová výraznou H1 a ostrý čitelný CTA.
5. [Landing Love](https://www.landing.love/) a [Lapa Ninja](https://www.lapa.ninja/): zdroje pro sekvenování úvodní scény a obrazovou hierarchii; nepřebírat hotové šablony.
6. Katalog `awesome-inspiration` v sousední chatové složce: Dark Design, Awwwards, One Page Love, Fonts In Use a The Animated Web byly prověřeny pro práci s kontrastem, sekvencí, servisní navigací, typografií a motionem. Návrh zůstane původní pro Studio Vlnka.

### Kandidátní média

- Preferovat existující soubory v `public/images/` a jejich popis v `public/images/ASSET-PROVENANCE.md`.
- Pro temný architektonický záběr byla ověřena fotografie s černými a zlatými stylingovými křesly: [Unsplash — Xalo Mustafa](https://unsplash.com/photos/barber-chairs-in-modern-salon-k79pEH5HB84), licence Unsplash. Je to ilustrační fotografie holičství, nikoliv Studio Vlnka; v hero bude označena jako ilustrační, nikdy jako důkaz skutečného interiéru.
- Pro záběr práce s klientem lze použít existující `studio-styling.webp` nebo `studio-colour.webp`; oba jsou ilustrační a mají odpovídající alt text.
- Video se zatím nepřidává: v projektu není ověřená salonní sekvence a video by zvýšilo náklady na přenos bez jasného přínosu. Pohyb vytvoří kamera/vrstvy, ne smyčkové video.

## Scénická sekvence

### Scéna 01 — vstup do studia (scroll 0–40%)

- Výška jednoho viewportu (`100svh`), hero připnutý ScrollTriggerem přibližně na 220–250 % scrollu.
- Pevná kamera je ve výšce očí, uvnitř jedné místnosti. Úvodní obraz kombinuje kompletní geometrii pokoje s fotografickým fallbackem pro zařízení bez WebGL.
- Text zůstane v samostatné rovině před fotografií: „Krása začíná u vás“, krátký skutečný popis salonu a primární „Objednat termín“.
- Navigace zůstane čitelná nad scénou; jazyky a přístup do rezervace budou dostupné také bez animace.

### Scéna 02 — otočení doprava (scroll 40–100%)

- Pokoj je uzavřený 3D shell s podlahou, stropem a čtyřmi stěnami, šesti křesly, zrcadly, pulty, recepcí, mosaznými detaily a světly.
- Jediná perspektivní kamera zůstává na místě; GSAP/ScrollTrigger při připnutí stage plynule otáčí pouze yaw kamery z 0° na −180°.
- Pohled postupně přechází z čelní zdi přes pravou stranu místnosti až za návštěvníka. Copy se mění ve stejném průběhu, zatímco stránka ani její karty se neotáčí.

### Scéna 03 — detail péče a odchod do stránky (scroll 78–100%)

- Na pravé rovině se ukáže detail práce s vlasy a krátká věta o osobním přístupu; druhý CTA odkaz povede do rezervace.
- Po dokončení otočení se pin uvolní bez skoku a návštěvník pokračuje na běžnou svislou homepage.
- Zachované bloky po hero: představení salonu, postup návštěvy, skutečné služby/ceny z API, tým, rezervace a společný footer.

## Implementace

1. `src/components/ImmersiveSalonScene.tsx` vytváří pokoj a canvas WebGL; HTML overlay obsahuje skutečné odkazy, text a CTA.
2. Three.js vykresluje geometrii. ScrollTrigger připne jedinou hero stage na 320% scrollu a GSAP zapisuje yaw kamery, ne rotaci DOM.
3. Na mobilu se stejná kamera drží na místě a používá nižší pixel ratio; `IntersectionObserver` pozastaví kreslení po odchodu scény z viewportu.
4. Prohlížeč bez WebGL dostane licencovanou hero fotografii; `prefers-reduced-motion` vypne pin a kamerový pohyb a zpřístupní statický obsah.
5. Zatím jde o prostorový koncept z procedurální geometrie. Uživatel slíbil dodat fotografie skutečného interiéru; až dorazí, použijí se jako materiály/obrazová výplň zdí a doladí perspektiva. Screenshot návrhu se nepoužije jako texturovaná bitmapa.
6. Route homepage je lazy-loaded, aby Three.js nebylo požadavkem pro booking, kontakt ani ostatní stránky. Rezervace a API se tím nemění.

## Kontrola před schválením

- Desktop: 1440×900 a 1920×1080; mobil: 390×844 a 360×800; tablet: 768×1024.
- Ověřit start čelem, plynulé otočení kamery doprava až za návštěvníka a návrat při scrollu zpět.
- Vyzkoušet kolečko, trackpad, dotyk, klávesnici, jazyk CS/EN, odkazy do služeb a rezervace.
- Zkontrolovat `prefers-reduced-motion`, pomalejší mobil, chybějící API, načtení obrázků, horizontální přetečení, konzoli a síť.
- Požadované automatické ověření: `npm run build`, `npm test`, `npm run test:e2e` na funkčním prohlížeči; screenshoty skutečně renderované stránky v uvedených rozlišeních.
- Chrome DevTools MCP a Playwright MCP v Buddy nejsou připojené; jejich lokální servery lze spouštět jako klientské nástroje jen v odpovídajícím MCP klientovi. Zde se použije dostupný Playwright v repozitáři a případné dostupné prohlížečové nástroje, bez tvrzení, že neprovedené DevTools kontroly proběhly.

## Výsledek implementace

Aktualizace 2026-12-14: nová homepage úprava je rozpracovaná na lokální větvi `codex/cinematic-homepage`, založené z `main`. `origin/team/cinematic-wip` nemá společný merge-base s `main` a maže produkční backend, admin, testy i média, proto se z ní nic nepřebíralo. Rezervace, API, jazyk CS/EN, galerie, kontakt, admin i footer zůstávají zachované.

- `src/components/ImmersiveSalonScene.tsx` staví propojený 3D interiér z geometrií; Three.js kreslí scénu a ScrollTrigger připíná stage na 320% scrollu. Kamera zůstává ve středu místnosti a její yaw se mění o 180°.
- `.page-shell-home` nemá transformační přechod stránky, protože ten by vytvořil containing block a rozbil fixed pin. Přímé měření Chromiem potvrdilo, že při scrollY 400 a 900 zůstává připnutá scéna na horním okraji viewportu.
- Ilustrační demo upozornění zůstává viditelné v malé informační kartě. Logo je typografický SV wordmark inspirovaný dodaným obrázkem; není použit screenshot jako bitmapa.
- Služby, ceny, délky a stylisté se dál načítají ze stávajícího API. Každá nová ilustrační fotografie je uvedena v manifestu; pravá scéna se načítá hned, aby se při otočení neobjevila černá plocha.
- Pro `prefers-reduced-motion` se pin i otočení vypnou a alternativní statický obsah zůstane dostupný. Mobil používá vlastní kompozici a nižší pixel ratio.

## Ověření hotové verze

- `npm run build`: prošel (TypeScript + Vite). Three.js je samostatný chunk (527 kB minified / 130 kB gzip); Vite ponechává velikostní upozornění pro tento chunk.
- `npm test`: 9/9 testů prošlo.
- Aktualizovaný smoke „home shows the hero…“ prošel na desktopu 1920, laptopu 1440, tabletu 768 a mobilu 390 (mobilní běh se opakoval samostatně po dočasném odmítnutí spojení s test serverem).
- Visual capture celé homepage na desktopu 1920 prošel; test zaznamenal čistou konzoli, stránku i síť. Booking formulář bez submitu prošel na desktopu i mobilu. Manuální kontrola ověřila český H1, CTA `/booking`, 0 px overflow a 0 rozbitých obrázků.
- Vlastní responzivní kontrola navigace na 769, 900, 920 a 1024 px: 0 px overflow; menu se otevře při 769–920 px, desktopová navigace je aktivní při 1024 px.
- Aktuální screenshoty jsou dočasně v `/tmp/studio-vlnka-home-desktop-cs.png`, `/tmp/studio-vlnka-home-turn-desktop.png` a `/tmp/studio-vlnka-after-mobile-cs.png`.
- Testovací Chromium v tomto hostu nepovoluje WebGL kontext; v tomto prostředí proto nelze vizuálně potvrdit skutečný render ani 180° otočení kamery. Kód poskytuje foto fallback, a testovací Chrome už nemá WebGL console chyby. Úplná sada 36 E2E testů nebyla znovu spuštěna po opravách; výše uvedené targeted smoke/visual/booking testy prošly. Samostatný DevTools audit/Lighthouse nebyl proveden.
- Sqrap veřejný katalog funguje; API požadavek s dodaným klíčem vrátil HTTP 401. Není tvrzeno, že Figma, Magic UI nebo React Bits byly použity; nepřinesly zde přidanou hodnotu.
- Větev zůstává lokální a nic nebylo posláno na GitHub ani nasazeno do Renderu.

## Stav nástrojů a přístupů

- Sqrap veřejný katalog funguje bez klíče a poskytl filtrované dark/luxury/health návrhy. Při jednom API požadavku s uživatelem dodaným klíčem `/api/v1/match` vrátil HTTP 401; nepředpokládáme proto funkční autorizovaný MCP přístup. Projektový `.mcp.json` je lokální, ignorovaný Gitem a s právy `0600`; uživatel ho může opravit, pokud dodá platný klíč.
- Chrome DevTools MCP a Playwright MCP nejsou připojené v Buddy. Playwright testy v repozitáři jsou dostupné; technická kvalita týmu potvrdila, že lze také použít lokální Chrome DevTools MCP z jeho samostatné instalace. Figma MCP není v tomto chatu dostupné, proto se návrh opře o dodanou referenci a Sqrap/awesome-inspiration.
