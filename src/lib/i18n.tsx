import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";

export type Lang = "cs" | "en";

const dictionaries: Record<Lang, Record<string, string>> = {
  cs: {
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
    "common.room": "služba",
    "common.rooms": "služby",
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
    "common.error": "Nastala chyba.",
    "common.retry": "Zkusit znova",
    "common.all": "Vše",
    "common.demo": "Demo",
    "common.capacity": "Kapacita",
    "common.size": "Velikost",
    "common.total": "Celkem",
    "common.price": "Cena",
    "common.optional": "nepovinné",
    "common.required": "povinné",
    "common.person": "klient",
    "common.persons": "klienti",
    "common.nightUnit": "den",
    "common.currency": "Kč",
    "common.language": "Jazyk",
    "common.dismiss": "Zavřít",
    "home.heroEyebrow": "PREMIUM BARBERSHOP",
    "home.heroTitleGood": "Good hair.",
    "home.heroTitleFeeling": "Good feeling.",
    "home.heroTitleCs": "Vlasy, ve kterých se cítíte sami sebou.",
    "home.leadCs": "Střih, barva a péče s rozmyslem. Klidné křeslo, dobrá káva a dost času, aby výsledky seděly právě vám.",
    "home.leadEn": "Thoughtful cuts, colour and care. A calm chair, a good coffee, and time to get it right.",
    "home.bookBtn": "Book an appointment",
    "home.exploreBtn": "Explore services",
    "home.noteStudio": "Studio Vlnka",
    "home.noteByAppointment": "By appointment",
    "home.sideNote": "CARE • CRAFT • YOU",
    "home.sideNoteCs": "PÉCE • ŘEMESLO • VY",
    "ritual.titleCs": "Dobrý účes začíná dobrým rozhovorem.",
    "ritual.titleEn": "Good hair starts with a good conversation.",
    "ritual.descCs": "Žádné účesy jako přes kopírák. Jen chvíle na to zjistit, co se líbí právě vám.",
    "ritual.descEn": "No one-size-fits-all looks. Just a little time to understand what feels like you.",
    "ritual.listenFirstCs": "Nejdřív nasloucháme.",
    "ritual.listenFirstEn": "We listen first.",
    "ritual.planTogetherCs": "Plán tvoříme společně.",
    "ritual.planTogetherEn": "We make a plan together.",
    "ritual.leaveFeelingCs": "Odcházíte pořád sama sebou.",
    "ritual.leaveFeelingEn": "A look made for your real life, with simple tips to keep it feeling good.",
    "services.titleCs": "Naše služby",
    "services.titleEn": "Our services",
    "services.careThatGoesTheDistance": "Péče, která vydrží.",
    "services.careThatGoesTheDistanceEn": "Care that goes the distance.",
    "team.titleCs": "Náš tým",
    "team.titleEn": "Experts in premium grooming.",
    "booking.ctaH2Cs": "A little time for yourself.",
    "booking.ctaH2En": "A little time for yourself.",
    "booking.hoursEn": "Mon–Fri 9–18 • Sat by appointment",
    "booking.hoursCs": "Po–Pá 9–18 • So po domluvě",
    "contact.titleCs": "Kontakt",
    "contact.titleEn": "Contact",
    "contact.address": "Brno, Veveří 42",
    "contact.phone": "Phone: +420 777 123 456",
    "contact.email": "Email: info@barbershop-vlnka.cz",
    "contact.openingHours": "Mon–Fri 9–18 · Sat 9–14",
    "contact.closed": "Neděle: zavřeno",
    "notfound.title": "404",
    "notfound.message": "Page not found",
    "notfound.backHome": "Back home",
    "home.welcome": "Welcome to Studio Vlnka",
    "home.intro": "We believe a great haircut starts with listening.",
    "team.experts": "Experts in premium grooming.",
    "home.wallet": "A little time for yourself.",
    "common.duration": "min",
  },
  en: {
    "demo.bannerTitle": "Demo mode",
    "demo.bannerText": "This is a demo version of the website.",
    "nav.home": "Home",
    "nav.services": "Services",
    "nav.team": "Team",
    "nav.booking": "Booking",
    "nav.gallery": "Gallery",
    "nav.contact": "Contact",
    "nav.menu": "Menu",
    "common.from": "from",
    "common.perNight": "",
    "common.perStay": "",
    "common.night": "night",
    "common.nights": "nights",
    "common.nights2": "nights",
    "common.guest": "client",
    "common.guests": "clients",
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
    "common.next": "Next",
    "common.close": "Close",
    "common.loading": "Loading…",
    "common.error": "Something went wrong.",
    "common.retry": "Retry",
    "common.all": "All",
    "common.demo": "Demo",
    "common.capacity": "Sleeps",
    "common.size": "Size",
    "common.total": "Total",
    "common.price": "Price",
    "common.optional": "optional",
    "common.required": "required",
    "common.person": "person",
    "common.persons": "people",
    "common.nightUnit": "day",
    "common.currency": "CZK",
    "common.language": "Language",
    "common.dismiss": "Dismiss",
    "home.heroEyebrow": "PREMIUM BARBERSHOP",
    "home.heroTitleGood": "Good hair.",
    "home.heroTitleFeeling": "Good feeling.",
    "home.heroTitleCs": "Vlasy, ve kterých se cítíte sami sebou.",
    "home.leadCs": "Střih, barva a péče s rozmyslem. Klidné křeslo, dobrá káva a dost času, aby výsledky seděly právě vám.",
    "home.leadEn": "Thoughtful cuts, colour and care. A calm chair, a good coffee, and time to get it right.",
    "home.bookBtn": "Book an appointment",
    "home.exploreBtn": "Explore services",
    "home.noteStudio": "Studio Vlnka",
    "home.noteByAppointment": "By appointment",
    "home.sideNote": "CARE • CRAFT • YOU",
    "home.sideNoteCs": "PÉCE • ŘEMESLO • VY",
    "ritual.titleCs": "Dobrý účes začíná dobrým rozhovorem.",
    "ritual.titleEn": "Good hair starts with a good conversation.",
    "ritual.descCs": "Žádné účesy jako přes kopírák. Jen chvíle na to zjistit, co se líbí právě vám.",
    "ritual.descEn": "No one-size-fits-all looks. Just a little time to understand what feels like you.",
    "ritual.listenFirstCs": "Nejdřív nasloucháme.",
    "ritual.listenFirstEn": "We listen first.",
    "ritual.planTogetherCs": "Plán tvoříme společně.",
    "ritual.planTogetherEn": "We make a plan together.",
    "ritual.leaveFeelingCs": "Odcházíte pořád sama sebou.",
    "ritual.leaveFeelingEn": "A look made for your real life, with simple tips to keep it feeling good.",
    "services.titleCs": "Naše služby",
    "services.titleEn": "Our services",
    "services.careThatGoesTheDistance": "Péče, která vydrží.",
    "services.careThatGoesTheDistanceEn": "Care that goes the distance.",
    "team.titleCs": "Náš tým",
    "team.titleEn": "Experts in premium grooming.",
    "booking.ctaH2Cs": "A little time for yourself.",
    "booking.ctaH2En": "A little time for yourself.",
    "booking.hoursEn": "Mon–Fri 9–18 • Sat by appointment",
    "booking.hoursCs": "Po–Pá 9–18 • So po domluvě",
    "contact.titleCs": "Kontakt",
    "contact.titleEn": "Contact",
    "contact.address": "Brno, Veveří 42",
    "contact.phone": "Phone: +420 777 123 456",
    "contact.email": "Email: info@barbershop-vlnka.cz",
    "contact.openingHours": "Mon–Fri 9–18 · Sat 9–14",
    "contact.closed": "Neděle: zavřeno",
    "notfound.title": "404",
    "notfound.message": "Page not found",
    "notfound.backHome": "Back home",
    "home.welcome": "Welcome to Studio Vlnka",
    "home.intro": "We believe a great haircut starts with listening.",
    "team.experts": "Experts in premium grooming.",
    "home.wallet": "A little time for yourself.",
    "common.duration": "min",
  },
};

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function readStoredLang(): Lang {
  try {
    const saved = localStorage.getItem("i18n_lang");
    if (saved === "cs" || saved === "en") return saved;
  } catch {
    /* private mode */
  }
  return "cs";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStoredLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("i18n_lang", next);
    } catch {
      /* private mode */
    }
  }, []);

  const toggleLang = useCallback(
    () => setLang(lang === "cs" ? "en" : "cs"),
    [lang, setLang]
  );

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: (key: string) => {
        const dict = lang === "cs" ? dictionaries.cs : dictionaries.en;
        return dict[key] || key;
      },
    }),
    [lang, setLang, toggleLang]
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
