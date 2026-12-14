# Studio Vlnka — plán filmového redesignu homepage

## Výchozí stav a zdroje

- Produkční základ je větev `main`; pracuje se na lokální větvi `codex/cinematic-homepage`.
- Nasazení je na Renderu: `https://studio-vlnka-1.onrender.com/`. Změny zůstanou lokální, dokud nebude zvlášť schválen push.
- Projekt je React 19 + Vite + TypeScript. Homepage je `src/pages/Home.tsx`; sdílená navigace a layout jsou v `src/components/Header.tsx` a `Layout.tsx`.
- Aktuálně jsou v projektu GSAP 3.15 a ScrollTrigger. Není důvod přidávat Three.js ani další motion knihovnu, pokud CSS 3D + GSAP prokážou přesvědčivý výsledek.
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

### Scéna 01 — vstup do studia (scroll 0–35%)

- Výška jednoho viewportu (`100svh`), hero připnutý ScrollTriggerem přibližně na 220–250 % scrollu.
- Kamera míří přímo na přední stěnu. Ta vyplní viewport a nese fotografii interiéru, jemnou vinětu, odlesk zrcadla a decentní zlatou linku.
- Text zůstane v samostatné rovině před fotografií: „Krása začíná u vás“, krátký skutečný popis salonu a primární „Objednat termín“.
- Navigace zůstane čitelná nad scénou; jazyky a přístup do rezervace budou dostupné také bez animace.

### Scéna 02 — otočení doprava (scroll 35–78%)

- Scéna bude tvořena skutečnými samostatnými 3D rovinami ve sdíleném prostoru, ne kartami ani transformací celé stránky.
- `.cinematic-stage` nastaví `perspective` a `perspective-origin`; `.cinematic-world` a jednotlivé plochy použijí `transform-style: preserve-3d`.
- ScrollTrigger připne stage. GSAP bude scrubovat `cameraRig` kolem osy Y z `0deg` přibližně na `-48deg` (směr znaménka se ověří v prohlížeči), s malým posunem Z a rozdílným parallaxem podlahy, odlesku a popředí.
- Pravá stěna/obrazová rovina se tak otevře do pohledu postupně; obraz a obsah na ní budou součástí scény. Textová a rezervační vrstva zůstane čitelná a nezávislá na rotaci světa.

### Scéna 03 — detail péče a odchod do stránky (scroll 78–100%)

- Na pravé rovině se ukáže detail práce s vlasy a krátká věta o osobním přístupu; druhý CTA odkaz povede do rezervace.
- Po dokončení otočení se pin uvolní bez skoku a návštěvník pokračuje na běžnou svislou homepage.
- Zachované bloky po hero: představení salonu, postup návštěvy, skutečné služby/ceny z API, tým, rezervace a společný footer.

## Implementační plán

1. Vytvořit samostatnou komponentu pro stage, 3D svět, stěny a overlay. Nepřepisovat formulář rezervací ani API.
2. Pomocí CSS 3D umístit přední a pravou rovinu v jedné prostorové scéně. GSAP/ScrollTrigger bude měnit yaw `cameraRig`, ne rotovat celý DOM dokument.
3. Pro perspektivu začít s `perspective: 1400px` na desktopu, `perspective: 1100px` na mobilu; hloubku místnosti držet přibližně na 42–52 % šířky viewportu. Čísla doladit screenshoty a reálným scroll testem.
4. Animovat hlavně `transform` a `opacity`. Žádný kontinuální blur, těžký film grain ani smyčkové video. Fotografie načíst jako WebP, hero s vysokou prioritou, další scéna odloženě.
5. Použít CSS vrstvy pro stíny a zlato místo těžkých filtrů; žádné horizontal overflow.
6. Mobile-first adaptace: kratší připnutí, yaw přibližně 30–38°, kratší text, CTA ve snadném dosahu palce, přímá čitelná kompozice. Když není dost výkonu, přejít na dvě vrstvy s cross-fade/parallaxem.
7. Při `prefers-reduced-motion: reduce` vypnout pin, yaw, parallax a vstupní pohyby; obě scény zobrazit ve statickém toku s plně dostupnými odkazy.
8. Nepřidávat Three.js: plochy jsou fotografické roviny a efekt je řízený jedinou osou, takže CSS 3D je lehčí a snadněji dostupné.

## Kontrola před schválením

- Desktop: 1440×900 a 1920×1080; mobil: 390×844 a 360×800; tablet: 768×1024.
- Ověřit start čelem, plynulý pohyb doprava a čitelný vstup pravé scény; scroll zpět musí vracet kameru bez záblesků či skoků.
- Vyzkoušet kolečko, trackpad, dotyk, klávesnici, jazyk CS/EN, odkazy do služeb a rezervace.
- Zkontrolovat `prefers-reduced-motion`, pomalejší mobil, chybějící API, načtení obrázků, horizontální přetečení, konzoli a síť.
- Požadované automatické ověření: `npm run build`, `npm test`, `npm run test:e2e` na funkčním prohlížeči; screenshoty skutečně renderované stránky v uvedených rozlišeních.
- Chrome DevTools MCP a Playwright MCP v Buddy nejsou připojené; jejich lokální servery lze spouštět jako klientské nástroje jen v odpovídajícím MCP klientovi. Zde se použije dostupný Playwright v repozitáři a případné dostupné prohlížečové nástroje, bez tvrzení, že neprovedené DevTools kontroly proběhly.

## Výsledek implementace

Implementace je hotová na lokální větvi `codex/cinematic-homepage`, založené z `main`. `origin/team/cinematic-wip` nemá společný merge-base s `main` a maže produkční backend, admin, testy i média, proto se z ní nic nepřebíralo. Rezervace, API, jazyk CS/EN, galerie, kontakt, admin i footer zůstaly součástí projektu.

- Nová komponenta `src/components/ImmersiveSalonScene.tsx` staví přední a boční fotografické roviny v CSS 3D (`perspective`, `preserve-3d`). GSAP/ScrollTrigger připíná scénu na 220 % desktopového a 150 % mobilního scrollu; yaw postupuje na 56° / 38° a odkrývá pravou scénu.
- `.page-shell-home` nemá transformační přechod stránky, protože ten by vytvořil containing block a rozbil fixed pin. Přímé měření Chromiem potvrdilo, že při scrollY 400 a 900 zůstává připnutá scéna na horním okraji viewportu.
- Ilustrační demo upozornění zůstává viditelné pod navigací. Logo je typografický SV wordmark inspirovaný dodaným obrázkem; není použit screenshot generátoru jako bitmapa.
- Služby, ceny, délky a stylisté se dál načítají ze stávajícího API. Každá nová ilustrační fotografie je uvedena v manifestu; pravá scéna se načítá hned, aby se při otočení neobjevila černá plocha.
- Pro `prefers-reduced-motion` se pin i otočení vypnou a druhá scéna je dostupná jako statický obsah. Mobil používá kratší pin, menší yaw a vlastní kompozici.

## Ověření hotové verze

- `npm run build`: prošel (TypeScript + Vite).
- `npm test`: 9/9 testů prošlo.
- Playwright: kompletní sada 36/36 prošla v rozlišeních 1920×1080, 1440×900, 768×1024 a 390×844; ověřila homepage, cesty do rezervace, formulář bez odeslání, navigaci, obrázky, přetékání a reduced-motion. Po opravě pinningového konfliktu znovu prošly desktopové i mobilní scroll testy.
- Screenshotové artefakty jsou v ignorované složce `test-results/screenshots/`. Finální hero a scroll snímky se znovu pořizují po opravě pinningu.
- Chrome DevTools MCP není v tomto Buddy chatu připojený. Konzole, síťové chyby, rozbitá média a viewporty byly kontrolovány přes existující Playwright konfiguraci; samostatný DevTools audit/Lighthouse nebyl proveden.
- Sqrap veřejný katalog funguje; API požadavek s dodaným klíčem vrátil HTTP 401. Není tvrzeno, že Figma, Magic UI nebo React Bits byly použity; nepřinesly zde přidanou hodnotu.
- Větev zůstává lokální a nic nebylo posláno na GitHub ani nasazeno do Renderu.

## Stav nástrojů a přístupů

- Sqrap veřejný katalog funguje bez klíče a poskytl filtrované dark/luxury/health návrhy. Při jednom API požadavku s uživatelem dodaným klíčem `/api/v1/match` vrátil HTTP 401; nepředpokládáme proto funkční autorizovaný MCP přístup. Projektový `.mcp.json` je lokální, ignorovaný Gitem a s právy `0600`; uživatel ho může opravit, pokud dodá platný klíč.
- Chrome DevTools MCP a Playwright MCP nejsou připojené v Buddy. Playwright testy v repozitáři jsou dostupné; technická kvalita týmu potvrdila, že lze také použít lokální Chrome DevTools MCP z jeho samostatné instalace. Figma MCP není v tomto chatu dostupné, proto se návrh opře o dodanou referenci a Sqrap/awesome-inspiration.
