import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "cs" | "en";

const cs = {
  "demo.bannerTitle": "UKÁZKOVÝ WEB",
  "demo.bannerText": "Studio Vlnka je demonstrační projekt. Objednávky jsou ukázkové, e-maily se neodesílají a platby neprobíhají.",
  "nav.home": "Domů",
  "nav.services": "Služby",
  "nav.team": "Tým",
  "nav.booking": "Rezervace",
  "nav.gallery": "Galerie",
  "nav.contact": "Kontakt",
  "nav.menu": "Menu",
  "nav.close": "Zavřít",
  "nav.admin": "Administrace",

  "common.from": "od",
  "common.perNight": "/ noc",
  "common.perStay": "za pobyt",
  "common.night": "noc",
  "common.nights": "nocí",
  "common.nights2": "noci",
  "common.guest": "host",
  "common.guests": "hostů",
  "common.adult": "dospělý",
  "common.adults": "dospělí",
  "common.children": "děti",
  "common.room": "pokoj",
  "common.rooms": "pokoje",
  "common.checkIn": "Příjezd",
  "common.checkOut": "Odjezd",
  "common.search": "Hledat",
  "common.checkAvailability": "Zkontrolovat dostupnost",
  "common.viewRooms": "Prohlédnout služby",
  "common.viewAll": "Zobrazit vše",
  "common.details": "Detail",
  "common.select": "Vybrat",
  "common.selected": "Vybráno",
  "common.edit": "Upravit",
  "common.back": "Zpět",
  "common.next": "Pokračovat",
  "common.close": "Zavřít",
  "common.loading": "Načítám…",
  "common.error": "Něco se pokazilo.",
  "common.retry": "Zkusit znovu",
  "common.all": "Vše",
  "common.demo": "Demo",
  "common.capacity": "Kapacita",
  "common.size": "Velikost",
  "common.bed": "Postel",
  "common.bathroom": "Koupelna",
  "common.private": "Vlastní",
  "common.shared": "Sdílená",
  "common.amenities": "Vybavení",
  "common.available": "Volné",
  "common.unavailable": "Obsazeno",
  "common.soldOut": "Obsazeno",
  "common.total": "Celkem",
  "common.price": "Cena",
  "common.optional": "nepovinné",
  "common.required": "povinné",
  "common.person": "osoba",
  "common.persons": "osoby",
  "common.nightUnit": "noc",
  "common.currency": "Měna",
  "common.language": "Jazyk",
  "common.dismiss": "Zavřít",

  "home.heroEyebrow": "PREMIUM BARBER · Prague",
  "home.heroTitle": "Luxusní barbershop v srdci města.",
  "home.heroLead":
    "Profesionální střihy, hřejivé ruce a atmosféra, která potěší. Přijďte ochutnat péči která klade důraz na detail.",
  "home.scroll": "Prohlédnout služby",
  "home.introEyebrow": "Vítejte ve Studiu Vlnka",
  "home.introTitle": "Místo pro váš jedinecký styl.",
  "home.introText":
    "Primavera Hostel je místo pro lidi, kteří chtějí Barcelonu zažít, ne jen odškrtnout. Nechali jsme domu jeho původní mozaiky, vysoké stropy a vůni dřeva. Přidali jsme pohodlné postele, tichou kuchyni a terasu, kde se dá snídaně protáhnout do poledne.",
  "home.stat1": "typů pokojů",
  "home.stat2": "kroků k metru",
  "home.stat3": "minut k Sagradě",
  "home.introCta": "Poznejte dům",
  "home.galleryEyebrow": "Dům",
  "home.galleryTitle": "Světlo, mozaiky a místo na zpomalení.",
  "home.galleryText":
    "Projděte si pokoje, kuchyni a terasu. Fotografie jsou ilustrační a slouží k představení atmosféry.",
  "home.galleryOpen": "Otevřít galerii",
  "home.galleryNote": "Ilustrační fotografie. Nejde o skutečné snímky ubytování.",
  "home.roomsEyebrow": "Pokoje",
  "home.roomsTitle": "Šest způsobů, jak tady spát.",
  "home.roomsText":
    "Od malého singles po suite s vlastní koupelnou. Ceny jsou za pokoj a noc, včetně lůžkovin a ručníků.",
  "home.roomsCta": "Všechny pokoje",
  "home.amenitiesEyebrow": "Vybavení",
  "home.amenitiesTitle": "Vše, co potřebujete. Nic, co by překáželo.",
  "home.amenitiesText":
    "Malý dům znamená krátké vzdálenosti a žádné fronty. Většinu věcí najdete do dvou minut od postele.",
  "home.locationEyebrow": "Lokalita",
  "home.locationTitle": "Eixample: mezi Gaudím a každodenní Barcelonou.",
  "home.locationText":
    "V tiché ulici stranou hlavních tahů, přesto blízko metra, kaváren a trhů. Poloha na mapě je demonstrační/testovací.",
  "home.locationNote":
    "Mapa je ilustrační a adresa je smyšlená. V ostrém provozu by zde byla skutečná poloha ubytování.",
  "home.storyEyebrow": "Příběh",
  "home.storyTitle": "Příběh jednoho bytu, který se stal domem.",
  "home.storyLead":
    "Primavera Hostel vznikla z představy malého domu, kde se hosté potkávají v kuchyni a večer se vracejí do tichého pokoje.",
  "home.storyBody":
    "Zachovali jsme původní dlaždice, vysoké stropy a světlo, které sem přichází odpoledne. Přidali jsme pohodlné postele, společnou kuchyni a terasu, kde se dá posedět i v lednu. Není to hotel s recepcí nonstop, ale dům, který má svůj rytmus.",
  "home.reviewsEyebrow": "Recenze",
  "home.reviewsTitle": "Co říkají hosté.",
  "home.reviewsText":
    "Ukázkové recenze pro demonstraci rozhraní. Nejsou ověřené ani skutečné.",
  "home.faqEyebrow": "Praktické",
  "home.faqTitle": "Časté otázky.",
  "home.contactEyebrow": "Kontakt",
  "home.contactTitle": "Napište nám.",
  "home.contactText":
    "Ozýváme se obvykle do jednoho pracovního dne. Pro rezervaci použijte rezervační formulář, pro cokoli jiného tento formulář.",
  "home.ctaEyebrow": "Rezervace",
  "home.newsletterTitle": "Dopisy z Eixample",
  "home.newsletterText":
    "Jednou za čas napíšeme, co se v domě děje a kam zajít v Barceloně. Žádný spam, odhlásit se dá kdykoli.",

  "booking.title": "Rezervace",
  "booking.step1": "Termín a pokoj",
  "booking.step2": "Údaje hosta",
  "booking.step3": "Souhrn",
  "booking.yourStay": "Váš pobyt",
  "booking.change": "Změnit",
  "booking.changeDates": "Změnit termín",
  "booking.room": "Pokoj",
  "booking.roomsCount": "Počet pokojů",
  "booking.nightsCount": "Počet nocí",
  "booking.guestsCount": "Počet hostů",
  "booking.contactDetails": "Kontaktní údaje",
  "booking.firstName": "Jméno",
  "booking.lastName": "Příjmení",
  "booking.email": "E-mail",
  "booking.phone": "Telefon",
  "booking.notes": "Poznámka pro hostitele",
  "booking.notesPlaceholder": "Příjezd pozdě večer, bezlepková snídaně…",
  "booking.consent":
    "Souhlasím s podmínkami rezervace a se zpracováním údajů pro účely této rezervace.",
  "booking.submit": "Odeslat rezervaci",
  "booking.submitting": "Odesílám…",
  "booking.priceBreakdown": "Kalkulace ceny",
  "booking.accommodation": "Ubytování",
  "booking.cleaning": "Úklid",
  "booking.cityTax": "Městská daň",
  "booking.discount": "Sleva za dlouhý pobyt",
  "booking.total": "Celkem",
  "booking.demoNotice":
    "Toto je TESTOVACÍ DEMO rezervace. Nic neplatíte, rezervace není skutečná. Nezadávejte skutečné osobní údaje – data se mohou po restartu demo serveru smazat.",
  "booking.paymentNote":
    "Platba v tomto demu neprobíhá. V ostrém provozu by zde následovalo zabezpečené platební rozhraní.",
  "booking.quoteLoading": "Počítám cenu…",
  "booking.checking": "Ověřuji dostupnost…",
  "booking.continueDetails": "Pokračovat na údaje",
  "booking.continueSummary": "Pokračovat na souhrn",
  "booking.backToRooms": "Zpět na pokoje",
  "booking.notAvailableTitle": "Termín už není volný",
  "booking.notAvailableText":
    "Vybraný pokoj se mezitím obsadil. Zvolte prosím jiný termín nebo pokoj.",
  "booking.invalidTitle": "Rezervaci nelze dokončit",
  "booking.requiredNote": "Povinné údaje jsou označené *.",
  "booking.consentError": "Potvrďte prosím podmínky rezervace.",
  "booking.summaryNote":
    "Odesláním vytvoříte TESTOVACÍ rezervaci ve stavu „čeká na potvrzení“. Žádná platba neproběhne. Použijte jen testovací údaje; data se mohou na bezplatném hostingu po restartu smazat.",
  "booking.success": "Rezervace byla vytvořena",
  "booking.successText":
    "Uložte si prosím kód rezervace. V tomto demu se jedná o ukázkovou rezervaci, ne o potvrzený pobyt.",
  "booking.viewReservation": "Zobrazit rezervaci",
  "booking.guest": "Host",
  "booking.emailNote":
    "V ostrém provozu by na tento e-mail odešlo potvrzení. Demo e-maily neodesílá.",
  "booking.terms": "Podmínky rezervace",

  "confirmation.title": "Vaše rezervace",
  "confirmation.pendingTitle": "Čeká na potvrzení",
  "confirmation.pendingText":
    "TESTOVACÍ rezervace byla přijata do demo systému. Není skutečná, žádná platba neproběhla a data se mohou po restartu smazat.",
  "confirmation.confirmedTitle": "Potvrzeno",
  "confirmation.confirmedText":
    "Provozovatel tuto rezervaci potvrdil. V tomto demu jde stále o ukázková data.",
  "confirmation.cancelledTitle": "Zrušeno",
  "confirmation.cancelledText": "Tato rezervace byla zrušena.",
  "confirmation.code": "Kód rezervace",
  "confirmation.status": "Stav",
  "confirmation.stay": "Pobyt",
  "confirmation.room": "Pokoj",
  "confirmation.guest": "Host",
  "confirmation.total": "Celková cena",
  "confirmation.demoBanner":
    "Demonstrační režim: žádná platba neproběhla, rezervace nezakládá skutečný pobyt.",
  "confirmation.whatNext": "Co dál",
  "confirmation.whatNextText":
    "V ostrém provozu byste nyní obdrželi e-mail s potvrzením a platebními instrukcemi. Zde si můžete rezervaci kdykoli znovu otevřít podle kódu.",
  "confirmation.backHome": "Zpět na úvod",
  "confirmation.contact": "Máte otázku? Napište nám",
  "confirmation.notFound": "Rezervace s tímto kódem nebyla nalezena.",
  "confirmation.lookupTitle": "Najít rezervaci",
  "confirmation.lookupText": "Zadejte kód rezervace, který jste obdrželi.",
  "confirmation.lookup": "Zobrazit",

  "rooms.title": "Pokoje",
  "rooms.subtitle":
    "Šest typů pokojů v jednom domě. Vyberte podle počtu hostů, koupelny a ceny.",
  "rooms.filters": "Filtry",
  "rooms.filterCapacity": "Kapacita",
  "rooms.filterBathroom": "Koupelna",
  "rooms.filterPrice": "Maximální cena za noc",
  "rooms.sort": "Řadit",
  "rooms.sortRecommended": "Doporučené",
  "rooms.sortPriceAsc": "Cena od nejnižší",
  "rooms.sortPriceDesc": "Cena od nejvyšší",
  "rooms.sortSize": "Podle velikosti",
  "rooms.anyCapacity": "Jakákoli kapacita",
  "rooms.upTo2": "Pro 2 hosty",
  "rooms.upTo3": "Pro 3 hosty",
  "rooms.upTo4": "Pro 4 a více",
  "rooms.anyBathroom": "Jakákoli koupelna",
  "rooms.privateOnly": "Vlastní koupelna",
  "rooms.sharedOnly": "Sdílená koupelna",
  "rooms.results": "nabídek",
  "rooms.noResults": "Žádný pokoj neodpovídá filtrům.",
  "rooms.noResultsText": "Zkuste uvolnit filtr ceny nebo kapacity.",
  "rooms.reset": "Zrušit filtry",
  "rooms.chooseDates": "Zadejte termín",
  "rooms.chooseDatesText":
    "Pro zobrazení skutečné dostupnosti a ceny zvolte datum příjezdu a odjezdu.",
  "rooms.available": "volných",
  "rooms.showUnavailable": "Zobrazit i obsazené",
  "rooms.hideUnavailable": "Skrýt obsazené",
  "rooms.notForParty": "Pro tento počet hostů malé",
  "rooms.priceFrom": "Cena od",
  "rooms.perNight": "za noc",
  "rooms.fitsParty": "Vejde se vám",
  "rooms.setDates": "Zadat termín",
  "rooms.updateSearch": "Aktualizovat hledání",
  "rooms.newSearch": "Nové hledání",
  "rooms.nightsLabel": "nocí",
  "rooms.guestsLabel": "hostů",

  "room.about": "O pokoji",
  "room.amenities": "Vybavení pokoje",
  "room.goodToKnow": "Dobré vědět",
  "room.maxGuests": "Maximálně hostů",
  "room.roomSize": "Velikost",
  "room.bedType": "Postel",
  "room.bathroomType": "Koupelna",
  "room.sharedBathNote": "Sdílená s jedním dalším pokojem, vždy čistá a vybavená.",
  "room.checkIn": "Příjezd",
  "room.checkOut": "Odjezd",
  "room.bookThisRoom": "Rezervovat tento pokoj",
  "room.pricePerNight": "Cena za noc",
  "room.cleaningFee": "Úklid",
  "room.availabilityFor": "Dostupnost pro váš termín",
  "room.selectDates": "Vyberte termín pro zobrazení ceny",
  "room.notForParty": "Tento pokoj je pro zvolený počet hostů malý.",
  "room.booked": "V tomto termínu je pokoj obsazený.",
  "room.freeUnits": "volné pokoje tohoto typu",
  "room.gallery": "Fotografie",
  "room.propertyPhotos": "Další prostory domu",
  "room.back": "Všechny pokoje",
  "room.minStay": "Minimální pobyt",
  "room.maxStay": "Maximální pobyt",
  "room.taxesNote":
    "Ceny jsou uvedeny v EUR za pokoj a noc. Případná městská daň je vidět v kalkulaci.",

  "reviews.all": "Všechny",
  "reviews.five": "5 hvězd",
  "reviews.four": "4 hvězdy",
  "reviews.demo": "Ukázkové recenze",
  "reviews.basedOn": "z 6 ukázkových recenzí",
  "reviews.none": "Pro tento filtr nejsou recenze.",
  "reviews.stayIn": "Pobyt",
  "reviews.source": "Zdroj",

  "faq.q1": "Jak probíhá příjezd a odjezd?",
  "faq.a1":
    "Příjezd je od 15:00, odjezd do 11:00. Recepce není nonstop; pozdní příjezd je potřeba domluvit předem. Úschova zavazadel je možná v den příjezdu i odjezdu.",
  "faq.q2": "Je v ceně snídaně?",
  "faq.a2":
    "Snídaně není automaticky v ceně. Podává se formou bufetu na terase za příplatek, vždy je potřeba ji objednat den předem.",
  "faq.q3": "Můžu přijet s dětmi?",
  "faq.a3":
    "Ano, do některých pokojů. Kapacita dětí je u každého pokoje uvedená. Děti do 3 let spí zdarma ve vlastní postýlce, pokud se vejde.",
  "faq.q4": "Jak je to s platbou a stornem?",
  "faq.a4":
    "V tomto demu platba neprobíhá. V ostrém provozu by byla platba řešena zabezpečeným poskytovatelem a podmínky storna by byly uvedeny u každé ceny před odesláním rezervace.",
  "faq.q5": "Je v domě výtah a bezbariérový přístup?",
  "faq.a5":
    "Dům je historický a v tomto demu neuvádíme bezbariérový přístup. Před rezervací doporučujeme ověřit konkrétní pokoj a trasu.",
  "faq.q6": "Můžu si uschovat zavazadla?",
  "faq.a6":
    "Ano, v den příjezdu a odjezdu je k dispozici uzamykatelná úschovna zavazadel. Je součástí vybavení domu.",

  "contact.name": "Jméno",
  "contact.email": "E-mail",
  "contact.subject": "Předmět",
  "contact.message": "Zpráva",
  "contact.send": "Odeslat zprávu",
  "contact.sending": "Odesílám…",
  "contact.success": "Děkujeme, zpráva dorazila. Ozveme se co nejdřív.",
  "contact.consent": "Souhlasím se zpracováním údajů pro účely odpovědi.",
  "contact.privacy": "Ochrana osobních údajů",
  "contact.error": "Zprávu se nepodařilo odeslat.",

  "newsletter.placeholder": "váš@email.cz",
  "newsletter.button": "Odebírat",
  "newsletter.consent": "Souhlasím se zasíláním novinek. Odhlásit se lze kdykoli.",
  "newsletter.success": "Hotovo. Děkujeme, že nám necháváte e-mail.",
  "newsletter.error": "Přihlášení se nepodařilo.",

  "footer.tagline": "Kadeřnické studio v Brně. Vlasy, péče a čas pro vás.",
  "footer.explore": "Objevte",
  "footer.practical": "Praktické",
  "footer.legal": "Právní informace",
  "footer.contact": "Kontakt",
  "footer.rights": "Všechna práva vyhrazena.",
  "footer.demo":
    "Studio Vlnka je ukázkový projekt. Kontaktní údaje, ceník i tým jsou ilustrační. Objednávky nejsou závazné.",
  "footer.credits": "Fotografie: Pexels (ilustrační), Sagrada Familia: Alvesgaspar, CC BY-SA 4.0.",
  "footer.creditsLink": "Zdroje fotografií",
  "footer.newsletter": "Newsletter",

  "legal.privacyTitle": "Ochrana osobních údajů",
  "legal.termsTitle": "Podmínky rezervace",
  "legal.cookiesTitle": "Cookies",
  "legal.creditsTitle": "Zdroje a licence",
  "legal.lastUpdated": "Poslední aktualizace: 2. prosince 2026",
  "legal.back": "Zpět na úvod",

  "notfound.title": "Tady nic není.",
  "notfound.text": "Stránka možná změnila adresu, nebo je odkaz neplatný.",
  "notfound.home": "Zpět na úvod",

  "meta.rooms": "Pokoje — Primavera Hostel",
  "meta.room": "Pokoj — Primavera Hostel",
  "meta.booking": "Rezervace — Primavera Hostel",
  "meta.confirmation": "Rezervace — Primavera Hostel",
  "meta.contact": "Kontakt — Primavera Hostel",
} as const;

type Dict = typeof cs;
type Key = keyof Dict;

const en: Record<Key, string> = {
  "demo.bannerTitle": "DEMO WEBSITE",
  "demo.bannerText": "Studio Vlnka is a demonstration project. Appointment requests are samples; no emails or payments are processed.",
  "nav.home": "Home",
  "nav.rooms": "Rooms",
  "nav.gallery": "Gallery",
  "nav.story": "Story",
  "nav.location": "Location",
  "nav.reviews": "Reviews",
  "nav.contact": "Contact",
  "nav.book": "Book",
  "nav.menu": "Menu",
  "nav.close": "Close",
  "nav.admin": "Admin",

  "common.from": "from",
  "common.perNight": "/ night",
  "common.perStay": "per stay",
  "common.night": "night",
  "common.nights": "nights",
  "common.nights2": "nights",
  "common.guest": "guest",
  "common.guests": "guests",
  "common.adult": "adult",
  "common.adults": "adults",
  "common.children": "children",
  "common.room": "room",
  "common.rooms": "rooms",
  "common.checkIn": "Check-in",
  "common.checkOut": "Check-out",
  "common.search": "Search",
  "common.checkAvailability": "Check availability",
  "common.viewRooms": "View rooms",
  "common.viewAll": "View all",
  "common.details": "Details",
  "common.select": "Select",
  "common.selected": "Selected",
  "common.edit": "Edit",
  "common.back": "Back",
  "common.next": "Continue",
  "common.close": "Close",
  "common.loading": "Loading…",
  "common.error": "Something went wrong.",
  "common.retry": "Try again",
  "common.all": "All",
  "common.demo": "Demo",
  "common.capacity": "Sleeps",
  "common.size": "Size",
  "common.bed": "Bed",
  "common.bathroom": "Bathroom",
  "common.private": "Private",
  "common.shared": "Shared",
  "common.amenities": "Amenities",
  "common.available": "Available",
  "common.unavailable": "Booked",
  "common.soldOut": "Booked",
  "common.total": "Total",
  "common.price": "Price",
  "common.optional": "optional",
  "common.required": "required",
  "common.person": "person",
  "common.persons": "people",
  "common.nightUnit": "night",
  "common.currency": "Currency",
  "common.language": "Language",
  "common.dismiss": "Dismiss",

  "home.heroEyebrow": "Boutique hostel · Eixample, Barcelona",
  "home.heroTitle": "A house where Barcelona slows down.",
  "home.heroLead":
    "Six rooms in a Modernista house a few steps from Sagrada Familia. Breakfast on the terrace, coffee all day, and the city within reach.",
  "home.scroll": "Explore the house",
  "home.introEyebrow": "Welcome to Primavera Hostel",
  "home.introTitle": "A small house, a lot of light.",
  "home.introText":
    "Primavera Hostel is for people who want to experience Barcelona, not tick it off. We kept the house's original mosaics, high ceilings and the smell of old wood. We added proper beds, a quiet kitchen and a terrace where breakfast can last until noon.",
  "home.stat1": "room types",
  "home.stat2": "steps to the metro",
  "home.stat3": "minutes to Sagrada",
  "home.introCta": "Meet the house",
  "home.galleryEyebrow": "The house",
  "home.galleryTitle": "Light, mosaics and room to slow down.",
  "home.galleryText":
    "Wander through the rooms, the kitchen and the terrace. Photography is illustrative and meant to convey the atmosphere.",
  "home.galleryOpen": "Open gallery",
  "home.galleryNote": "Illustrative photography. Not actual photographs of the property.",
  "home.roomsEyebrow": "Rooms",
  "home.roomsTitle": "Six ways to sleep here.",
  "home.roomsText":
    "From a small single to a suite with its own bathroom. Rates are per room per night, linen and towels included.",
  "home.roomsCta": "All rooms",
  "home.amenitiesEyebrow": "Amenities",
  "home.amenitiesTitle": "Everything you need. Nothing in the way.",
  "home.amenitiesText":
    "A small house means short distances and no queues. Most things are within two minutes of your bed.",
  "home.locationEyebrow": "Location",
  "home.locationTitle": "Eixample: between Gaudí and everyday Barcelona.",
  "home.locationText":
    "On a quiet street away from the main arteries, yet close to the metro, cafés and markets. The map location is demonstrative/test-only.",
  "home.locationNote":
    "The map is illustrative and the address is fictional. A live site would show the property's real location.",
  "home.storyEyebrow": "Story",
  "home.storyTitle": "The story of a flat that became a house.",
  "home.storyLead":
    "Primavera Hostel grew from the idea of a small house where guests meet in the kitchen and return to a quiet room in the evening.",
  "home.storyBody":
    "We kept the original tiles, the high ceilings and the light that arrives in the afternoon. We added comfortable beds, a shared kitchen and a terrace you can sit on even in January. It is not a hotel with a round-the-clock desk, but a house with its own rhythm.",
  "home.reviewsEyebrow": "Reviews",
  "home.reviewsTitle": "What guests say.",
  "home.reviewsText":
    "Sample reviews for interface demonstration. They are not verified or real.",
  "home.faqEyebrow": "Good to know",
  "home.faqTitle": "Frequently asked.",
  "home.contactEyebrow": "Contact",
  "home.contactTitle": "Write to us.",
  "home.contactText":
    "We usually reply within one working day. Use the booking form for a stay; use this form for anything else.",
  "home.ctaEyebrow": "Booking",
  "home.newsletterTitle": "Letters from Eixample",
  "home.newsletterText":
    "Now and then we write about the house and where to go in Barcelona. No spam, unsubscribe anytime.",
  "booking.title": "Book appointment",
  "booking.step1": "Date and service",
  "booking.step2": "Guest details",
  "booking.step3": "Summary",
  "booking.yourStay": "Your visit",
  "booking.change": "Change",
  "booking.changeDates": "Change dates",
  "booking.room": "Service",
  "booking.roomsCount": "Service",
  "booking.nightsCount": "Duration",
  "booking.guestsCount": "Stylist",
  "booking.contactDetails": "Contact details",
  "booking.firstName": "Name",
  "booking.lastName": "Last name",
  "booking.email": "Email",
  "booking.phone": "Phone",
  "booking.notes": "Notes for the barber",
  "booking.notesPlaceholder": "Late arrival, preferred stylist…",
  "booking.consent": "I agree to the booking terms and to my details being used for this reservation.",
  "booking.submit": "Send booking",
  "booking.submitting": "Sending…",
  "booking.priceBreakdown": "Price breakdown",
  "booking.accommodation": "Service",
  "booking.cleaning": "Add-on",
  "booking.cityTax": "City tax",
  "booking.discount": "Discount",
  "booking.total": "Total",
  "booking.demoNotice":
    "This is a TEST DEMO booking. You pay nothing and it does not confirm a real stay. Do not enter real personal data; data may be deleted after a free-host restart.",
  "booking.paymentNote":
    "No payment is taken in this demo. Never enter real payment details. This is test-only.",
  "booking.quoteLoading": "Calculating…",
  "booking.checking": "Checking availability…",
  "booking.continueDetails": "Continue to details",
  "booking.continueSummary": "Continue to summary",
  "booking.backToRooms": "Back to services",
  "booking.notAvailableTitle": "No longer available",
  "booking.notAvailableText":
    "The selected service is no longer available. Please choose another service or stylist.",
  "booking.invalidTitle": "Booking cannot continue",
  "booking.requiredNote": "Required fields are marked *.",
  "booking.consentError": "Please accept the booking terms.",
  "booking.summaryNote":
    "Sending creates a sample booking in the “pending” state. No payment is taken.",
  "booking.success": "Booking created",
  "booking.successText":
    "Please keep the booking code. In this demo it is a test booking, not a confirmed stay, and it may disappear after restart.",
  "booking.viewReservation": "View booking",
  "booking.guest": "Guest",
  "booking.emailNote":
    "This demo sends no emails. Save your test booking code.",
  "booking.terms": "Booking terms",

  "booking.title": "Booking",
  "booking.step1": "Dates and room",
  "booking.step2": "Guest details",
  "booking.step3": "Summary",
  "booking.yourStay": "Your stay",
  "booking.change": "Change",
  "booking.changeDates": "Change dates",
  "booking.room": "Room",
  "booking.roomsCount": "Rooms",
  "booking.nightsCount": "Nights",
  "booking.guestsCount": "Guests",
  "booking.contactDetails": "Contact details",
  "booking.firstName": "First name",
  "booking.lastName": "Last name",
  "booking.email": "Email",
  "booking.phone": "Phone",
  "booking.notes": "Note for the host",
  "booking.notesPlaceholder": "Late arrival, gluten-free breakfast…",
  "booking.consent":
    "I agree to the booking terms and to my details being used for this reservation.",
  "booking.submit": "Send booking",
  "booking.submitting": "Sending…",
  "booking.priceBreakdown": "Price breakdown",
  "booking.accommodation": "Accommodation",
  "booking.cleaning": "Cleaning",
  "booking.cityTax": "City tax",
  "booking.discount": "Long-stay discount",
  "booking.total": "Total",
  "booking.demoNotice":
    "This is a TEST DEMO booking. You pay nothing and it does not confirm a real stay. Do not enter real personal data; data may be deleted after a free-host restart.",
  "booking.paymentNote":
    "No payment is taken in this demo. Never enter real payment details. This is test-only.",
  "booking.quoteLoading": "Calculating…",
  "booking.checking": "Checking availability…",
  "booking.continueDetails": "Continue to details",
  "booking.continueSummary": "Continue to summary",
  "booking.backToRooms": "Back to rooms",
  "booking.notAvailableTitle": "No longer available",
  "booking.notAvailableText":
    "The room has just been taken. Please choose another date or room.",
  "booking.invalidTitle": "Booking cannot continue",
  "booking.requiredNote": "Required fields are marked *.",
  "booking.consentError": "Please accept the booking terms.",
  "booking.summaryNote":
    "Sending creates a sample booking in the “pending” state. No payment is taken.",
  "booking.success": "Booking created",
  "booking.successText":
    "Please keep the booking code. In this demo it is a test booking, not a confirmed stay, and it may disappear after restart.",
  "booking.viewReservation": "View booking",
  "booking.guest": "Guest",
  "booking.emailNote":
    "This demo sends no emails. Save your test booking code.",
  "booking.terms": "Booking terms",

  "confirmation.title": "Your booking",
  "confirmation.pendingTitle": "Awaiting confirmation",
  "confirmation.pendingText":
    "The test booking was received by the demo system. It is not real, no payment was taken, and data may be deleted after restart.",
  "confirmation.confirmedTitle": "Confirmed",
  "confirmation.confirmedText":
    "The host marked this booking as confirmed in the demo. It is still test data, not a real stay.",
  "confirmation.cancelledTitle": "Cancelled",
  "confirmation.cancelledText": "This booking has been cancelled.",
  "confirmation.code": "Booking code",
  "confirmation.status": "Status",
  "confirmation.stay": "Stay",
  "confirmation.room": "Room",
  "confirmation.guest": "Guest",
  "confirmation.total": "Total",
  "confirmation.demoBanner":
    "Demo mode: no payment was taken and the booking does not create a real stay.",
  "confirmation.whatNext": "What happens next",
  "confirmation.whatNextText":
    "A live site would now send an email with confirmation and payment instructions. Here you can reopen this booking anytime with its code.",
  "confirmation.backHome": "Back home",
  "confirmation.contact": "A question? Write to us",
  "confirmation.notFound": "No booking was found with this code.",
  "confirmation.lookupTitle": "Find a booking",
  "confirmation.lookupText": "Enter the booking code you received.",
  "confirmation.lookup": "View",

  "rooms.title": "Rooms",
  "rooms.subtitle":
    "Six room types in one house. Choose by party size, bathroom and price.",
  "rooms.filters": "Filters",
  "rooms.filterCapacity": "Sleeps",
  "rooms.filterBathroom": "Bathroom",
  "rooms.filterPrice": "Maximum price per night",
  "rooms.sort": "Sort",
  "rooms.sortRecommended": "Recommended",
  "rooms.sortPriceAsc": "Price low to high",
  "rooms.sortPriceDesc": "Price high to low",
  "rooms.sortSize": "By size",
  "rooms.anyCapacity": "Any capacity",
  "rooms.upTo2": "For 2 guests",
  "rooms.upTo3": "For 3 guests",
  "rooms.upTo4": "For 4 or more",
  "rooms.anyBathroom": "Any bathroom",
  "rooms.privateOnly": "Private bathroom",
  "rooms.sharedOnly": "Shared bathroom",
  "rooms.results": "offers",
  "rooms.noResults": "No room matches these filters.",
  "rooms.noResultsText": "Try loosening the price or capacity filter.",
  "rooms.reset": "Clear filters",
  "rooms.chooseDates": "Choose dates",
  "rooms.chooseDatesText":
    "Pick check-in and check-out to see real availability and rates.",
  "rooms.available": "available",
  "rooms.showUnavailable": "Show booked rooms",
  "rooms.hideUnavailable": "Hide booked rooms",
  "rooms.notForParty": "Too small for this party",
  "rooms.priceFrom": "From",
  "rooms.perNight": "per night",
  "rooms.fitsParty": "Fits your party",
  "rooms.setDates": "Set dates",
  "rooms.updateSearch": "Update search",
  "rooms.newSearch": "New search",
  "rooms.nightsLabel": "nights",
  "rooms.guestsLabel": "guests",

  "room.about": "About the room",
  "room.amenities": "Room amenities",
  "room.goodToKnow": "Good to know",
  "room.maxGuests": "Maximum guests",
  "room.roomSize": "Size",
  "room.bedType": "Bed",
  "room.bathroomType": "Bathroom",
  "room.sharedBathNote": "Shared with one other room, always clean and fully equipped.",
  "room.checkIn": "Check-in",
  "room.checkOut": "Check-out",
  "room.bookThisRoom": "Book this room",
  "room.pricePerNight": "Price per night",
  "room.cleaningFee": "Cleaning",
  "room.availabilityFor": "Availability for your dates",
  "room.selectDates": "Choose dates to see the price",
  "room.notForParty": "This room is too small for the selected party.",
  "room.booked": "The room is booked for these dates.",
  "room.freeUnits": "rooms of this type available",
  "room.gallery": "Photographs",
  "room.propertyPhotos": "More of the house",
  "room.back": "All rooms",
  "room.minStay": "Minimum stay",
  "room.maxStay": "Maximum stay",
  "room.taxesNote":
    "Rates are in EUR per room per night. Any city tax is shown in the breakdown.",

  "reviews.all": "All",
  "reviews.five": "5 stars",
  "reviews.four": "4 stars",
  "reviews.demo": "Sample reviews",
  "reviews.basedOn": "from 6 sample reviews",
  "reviews.none": "No reviews for this filter.",
  "reviews.stayIn": "Stay",
  "reviews.source": "Source",

  "faq.q1": "How do check-in and check-out work?",
  "faq.a1":
    "Check-in is from 15:00, check-out until 11:00. There is no 24-hour reception; late arrival must be arranged in advance. Luggage storage is available on arrival and departure days.",
  "faq.q2": "Is breakfast included?",
  "faq.a2":
    "Breakfast is not included by default. A buffet is served on the terrace for an extra charge and should be ordered the day before.",
  "faq.q3": "Can I stay with children?",
  "faq.a3":
    "Yes, in selected rooms. Each room lists its child capacity. Children under 3 sleep free in their own cot if it fits.",
  "faq.q4": "How do payment and cancellation work?",
  "faq.a4":
    "No payment is taken in this demo. A live site would use a secure payment provider and show cancellation terms next to each rate before the booking is sent.",
  "faq.q5": "Is there a lift and step-free access?",
  "faq.a5":
    "The house is historic and this demo does not claim step-free access. Please check the specific room and route before booking.",
  "faq.q6": "Can I store my luggage?",
  "faq.a6":
    "Yes, lockable luggage storage is available on arrival and departure days as part of the house amenities.",

  "contact.name": "Name",
  "contact.email": "Email",
  "contact.subject": "Subject",
  "contact.message": "Message",
  "contact.send": "Send message",
  "contact.sending": "Sending…",
  "contact.success": "Thank you, your message arrived. We will reply as soon as we can.",
  "contact.consent": "I agree to my details being used to answer this message.",
  "contact.privacy": "Privacy policy",
  "contact.error": "The message could not be sent.",

  "newsletter.placeholder": "you@email.com",
  "newsletter.button": "Subscribe",
  "newsletter.consent": "I agree to receive the newsletter. Unsubscribe anytime.",
  "newsletter.success": "Done. Thank you for leaving your email.",
  "newsletter.error": "Subscription failed.",

  "footer.tagline": "A hair salon in Brno. Hair, care and time for you.",
  "footer.explore": "Explore",
  "footer.practical": "Practical",
  "footer.legal": "Legal",
  "footer.contact": "Contact",
  "footer.rights": "All rights reserved.",
  "footer.demo":
    "Studio Vlnka is a demo project. Contact details, prices and staff are illustrative. Appointment requests are not binding.",
  "footer.credits": "Photography: Pexels (illustrative), Sagrada Familia: Alvesgaspar, CC BY-SA 4.0.",
  "footer.creditsLink": "Photo credits",
  "footer.newsletter": "Newsletter",

  "legal.privacyTitle": "Privacy policy",
  "legal.termsTitle": "Booking terms",
  "legal.cookiesTitle": "Cookies",
  "legal.creditsTitle": "Credits and licences",
  "legal.lastUpdated": "Last updated: 2 December 2026",
  "legal.back": "Back home",

  "notfound.title": "Nothing here.",
  "notfound.text": "The page may have moved, or the link is broken.",
  "notfound.home": "Back home",

  "meta.rooms": "Rooms — Primavera Hostel",
  "meta.room": "Room — Primavera Hostel",
  "meta.booking": "Booking — Primavera Hostel",
  "meta.confirmation": "Booking — Primavera Hostel",
  "meta.contact": "Contact — Primavera Hostel",
};

const dictionaries: Record<Lang, Record<Key, string>> = { cs, en };

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  pick: (csValue: string, enValue: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function initialLang(): Lang {
  try {
    const stored = localStorage.getItem("ph_lang");
    if (stored === "en" || stored === "cs") return stored;
    return navigator.language.toLowerCase().startsWith("en") ? "en" : "cs";
  } catch {
    return "cs";
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("ph_lang", lang);
    } catch {
      /* private mode */
    }
  }, [lang]);

  const setLang = useCallback((next: Lang) => setLangState(next), []);

  const t = useCallback(
    (key: Key, vars?: Record<string, string | number>) => {
      let value: string = dictionaries[lang][key] ?? cs[key] ?? key;
      if (vars) {
        for (const [name, replacement] of Object.entries(vars)) {
          value = value.replaceAll(`{${name}}`, String(replacement));
        }
      }
      return value;
    },
    [lang]
  );

  const pick = useCallback(
    (csValue: string | null, enValue: string | null) => {
      if (lang === "cs" && csValue) return csValue;
      if (lang === "en" && enValue) return enValue;
      return "";
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t, pick }), [lang, setLang, t, pick]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

export type { Key as I18nKey };
