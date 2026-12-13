import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "./auth.js";

export type Db = DatabaseSync;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','manager')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name_cs TEXT NOT NULL,
  name_en TEXT NOT NULL,
  desc_cs TEXT NOT NULL,
  desc_en TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('cut','color','care','styling')),
  duration_min INTEGER NOT NULL,
  price_cents INTEGER NOT NULL,
  image TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stylists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role_cs TEXT NOT NULL,
  role_en TEXT NOT NULL,
  bio_cs TEXT NOT NULL,
  bio_en TEXT NOT NULL,
  image TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stylist_services (
  stylist_id INTEGER NOT NULL REFERENCES stylists(id) ON DELETE CASCADE,
  service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  PRIMARY KEY (stylist_id, service_id)
);

CREATE TABLE IF NOT EXISTS working_hours (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stylist_id INTEGER NOT NULL REFERENCES stylists(id) ON DELETE CASCADE,
  weekday INTEGER NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_min INTEGER NOT NULL,
  end_min INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS time_off (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stylist_id INTEGER NOT NULL REFERENCES stylists(id) ON DELETE CASCADE,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  idempotency_key TEXT UNIQUE,
  service_id INTEGER NOT NULL REFERENCES services(id),
  stylist_id INTEGER NOT NULL REFERENCES stylists(id),
  date TEXT NOT NULL,
  start_min INTEGER NOT NULL,
  end_min INTEGER NOT NULL,
  duration_min INTEGER NOT NULL,
  price_cents INTEGER NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','cancelled')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_appointments_stylist_date
  ON appointments(stylist_id, date, status);

CREATE TABLE IF NOT EXISTS content (
  key TEXT PRIMARY KEY,
  value_cs TEXT NOT NULL,
  value_en TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author TEXT NOT NULL,
  service TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text_cs TEXT NOT NULL,
  text_en TEXT NOT NULL,
  visit_date TEXT NOT NULL,
  source TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 1,
  demo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  handled INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS newsletter (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

const now = () => new Date().toISOString();

const SERVICES = [
  {
    slug: "dansky-strih",
    name_cs: "Dámský střih",
    name_en: "Women's cut",
    desc_cs:
      "Konzultace, mytí, střih na míru vašim vlasům a foukaná, která drží. Délku i tvar ladíme spolu, ne podle šablony.",
    desc_en:
      "A consultation, a wash, a cut shaped to your hair and a blow-dry that holds. We agree on the length and shape together, never from a template.",
    category: "cut",
    duration_min: 60,
    price_cents: 89000,
    image: "/images/service-cut.svg",
    sort: 1,
  },
  {
    slug: "pansky-strih",
    name_cs: "Pánský střih",
    name_en: "Men's cut",
    desc_cs:
      "Střih nůžkami i strojkem, kontury strojkem a úprava na sucho. Rychlá návštěva, po které nemusíte nic dohánět.",
    desc_en:
      "Scissor and clipper work, a clean outline and a dry finish. A quick visit that leaves nothing to fix at home.",
    category: "cut",
    duration_min: 30,
    price_cents: 49000,
    image: "/images/service-men.svg",
    sort: 2,
  },
  {
    slug: "detsky-strih",
    name_cs: "Dětský střih",
    name_en: "Kids' cut",
    desc_cs:
      "Pro děti do 12 let. Bez spěchu, s knížkou na klíně a s odměnou na konci. Poprvé i po sté.",
    desc_en:
      "For children up to 12. Unhurried, with a book on the lap and a small reward at the end. First time or hundredth.",
    category: "cut",
    duration_min: 30,
    price_cents: 39000,
    image: "/images/service-kids.svg",
    sort: 3,
  },
  {
    slug: "strih-a-foukana",
    name_cs: "Střih + foukaná",
    name_en: "Cut & blow-dry",
    desc_cs:
      "Dámský střih s delší foukanou a finální úpravou kulmou nebo žehličkou. Odcházíte hotoví, ne rozpracovaní.",
    desc_en:
      "A women's cut with a longer blow-dry and a finish with tongs or straighteners. You leave ready, not half done.",
    category: "cut",
    duration_min: 75,
    price_cents: 109000,
    image: "/images/service-cut.svg",
    sort: 4,
  },
  {
    slug: "odrosty",
    name_cs: "Barvení odrostů",
    name_en: "Root colour",
    desc_cs:
      "Přibarvení odrostů u kořínků včetně mytí a péče. Udrží barvu čistou mezi celobarveními.",
    desc_en:
      "A root touch-up including a wash and care. Keeps the colour clean between full colour appointments.",
    category: "color",
    duration_min: 90,
    price_cents: 129000,
    image: "/images/service-color.svg",
    sort: 5,
  },
  {
    slug: "celobarveni",
    name_cs: "Celobarvení",
    name_en: "Full colour",
    desc_cs:
      "Jednolitá barva po celé délce, včetně mytí a závěrečné péče. Odstín vybíráme u vzorníku při konzultaci.",
    desc_en:
      "One even colour through the full length, including a wash and finishing care. We choose the shade from the swatch book together.",
    category: "color",
    duration_min: 120,
    price_cents: 189000,
    image: "/images/service-color.svg",
    sort: 6,
  },
  {
    slug: "balayage",
    name_cs: "Melír / balayage",
    name_en: "Balayage",
    desc_cs:
      "Ručně malované přechody a světlé prameny. Nejdelší návštěva v salonu, ale výsledek vydrží měsíce.",
    desc_en:
      "Hand-painted transitions and light strands. The longest visit on the menu, but the result lasts for months.",
    category: "color",
    duration_min: 180,
    price_cents: 279000,
    image: "/images/service-balayage.svg",
    sort: 7,
  },
  {
    slug: "tonovani",
    name_cs: "Tónování a lesk",
    name_en: "Gloss & tone",
    desc_cs:
      "Oživení barvy a lesku mezi barveními. Vhodné i pro jemné zakrytí žlutých tónů.",
    desc_en:
      "Revives colour and shine between colour appointments. Also good for softening unwanted yellow tones.",
    category: "color",
    duration_min: 45,
    price_cents: 69000,
    image: "/images/service-gloss.svg",
    sort: 8,
  },
  {
    slug: "olaplex",
    name_cs: "Olaplex ošetření",
    name_en: "Olaplex treatment",
    desc_cs:
      "Obnova vazeb ve vlasech po barvení i dlouhém létě. Vlasy jsou pevnější, pružnější a lépe se upravují.",
    desc_en:
      "Rebuilds bonds after colour or a long summer. Hair feels stronger, springier and easier to style.",
    category: "care",
    duration_min: 30,
    price_cents: 59000,
    image: "/images/service-care.svg",
    sort: 9,
  },
  {
    slug: "hlubokka-pece",
    name_cs: "Hloubková péče",
    name_en: "Deep conditioning",
    desc_cs:
      "Maskou a masáží pokožky hlavy. Pro unavené vlasy, které potřebují klid a vláhu.",
    desc_en:
      "A mask and a scalp massage. For tired hair that needs calm and moisture.",
    category: "care",
    duration_min: 30,
    price_cents: 49000,
    image: "/images/service-care.svg",
    sort: 10,
  },
  {
    slug: "foukana",
    name_cs: "Foukaná",
    name_en: "Blow-dry",
    desc_cs:
      "Mytí a foukaná kartáčem, na kulato nebo rovně. Na schůzku, na večeři i jen tak pro sebe.",
    desc_en:
      "A wash and a round-brush blow-dry, smooth or with volume. For a meeting, a dinner or just for yourself.",
    category: "styling",
    duration_min: 30,
    price_cents: 45000,
    image: "/images/service-blowdry.svg",
    sort: 11,
  },
  {
    slug: "spolecensky-uces",
    name_cs: "Společenský účes",
    name_en: "Updo",
    desc_cs:
      "Svatební, plesový nebo jen slavnostní. Zkoušku doporučujeme alespoň dva týdny předem.",
    desc_en:
      "Wedding, prom or any celebration. We recommend a trial at least two weeks ahead.",
    category: "styling",
    duration_min: 60,
    price_cents: 99000,
    image: "/images/service-updo.svg",
    sort: 12,
  },
];

const STYLISTS = [
  {
    slug: "klara",
    name: "Klára Vondráčková",
    role_cs: "Majitelka a koloristka",
    role_en: "Owner and colourist",
    bio_cs:
      "Salon vede od roku 2016. Miluje přirozené odstíny, které dorůstají bez ostré linie, a delší konzultace u kávy.",
    bio_en:
      "She has run the salon since 2016. She loves natural shades that grow out without a hard line, and long consultations over coffee.",
    image: "/images/stylist-klara.svg",
    sort: 1,
    services: ["dansky-strih", "strih-a-foukana", "odrosty", "celobarveni", "balayage", "tonovani", "olaplex", "hlubokka-pece"],
  },
  {
    slug: "tereza",
    name: "Tereza Hálová",
    role_cs: "Kadeřnice",
    role_en: "Stylist",
    bio_cs:
      "Specialistka na jemné vlasy a střihy, které vydrží i bez fénu. Ráda ukazuje, jak si vlasy upravit doma.",
    bio_en:
      "A specialist in fine hair and cuts that work without a hairdryer. She likes to show you how to style your hair at home.",
    image: "/images/stylist-tereza.svg",
    sort: 2,
    services: ["dansky-strih", "detsky-strih", "strih-a-foukana", "tonovani", "olaplex", "hlubokka-pece", "foukana", "spolecensky-uces"],
  },
  {
    slug: "marek",
    name: "Marek Doležal",
    role_cs: "Barber a kadeřník",
    role_en: "Barber and stylist",
    bio_cs:
      "Pánské střihy, vousy a klasické kontury. Ví, že nejlepší střih je ten, který zvládnete ráno sami.",
    bio_en:
      "Men's cuts, beards and classic outlines. He knows the best cut is the one you can manage yourself in the morning.",
    image: "/images/stylist-marek.svg",
    sort: 3,
    services: ["dansky-strih", "pansky-strih", "detsky-strih", "foukana"],
  },
  {
    slug: "ema",
    name: "Ema Šimková",
    role_cs: "Junior kadeřnice",
    role_en: "Junior stylist",
    bio_cs:
      "Čerstvě po škole, s citem pro krátké střihy a trpělivostí u dětí. Pod dohledem Kláry i u barvení.",
    bio_en:
      "Fresh out of school, with an eye for short cuts and patience with children. Also assists Klára with colour.",
    image: "/images/stylist-ema.svg",
    sort: 4,
    services: ["dansky-strih", "pansky-strih", "detsky-strih", "tonovani", "hlubokka-pece", "foukana"],
  },
];

// weekday: 0 = Sunday … 6 = Saturday
const HOURS: Record<string, Array<[number, number, number]>> = {
  klara: [
    [2, 540, 1080],
    [3, 540, 1080],
    [4, 540, 1080],
    [5, 540, 1080],
    [6, 540, 780],
  ],
  tereza: [
    [1, 600, 1140],
    [2, 600, 1140],
    [4, 600, 1140],
    [5, 600, 1140],
    [6, 540, 780],
  ],
  marek: [
    [1, 540, 1200],
    [2, 540, 1200],
    [3, 540, 1200],
    [4, 540, 1200],
    [5, 540, 1200],
  ],
  ema: [
    [1, 540, 1020],
    [3, 540, 1020],
    [4, 540, 1020],
    [5, 540, 1020],
  ],
};

const CONTENT: Record<string, [string, string]> = {
  hero_eyebrow: ["Kadeřnictví · Brno, Veveří", "Hair salon · Brno, Czechia"],
  hero_title: ["Vlasy, které vypadají jako vy.", "Hair that still looks like you."],
  hero_lead: [
    "Malý salon na Veveří, kde si na vás uděláme čas. Střih, barva i péče od lidí, kteří vás budou znát jménem.",
    "A small salon on Veveří where we make time for you. Cuts, colour and care from people who will know your name.",
  ],
  intro_title: ["Místo, kde se nespěchá.", "A place with no rush in it."],
  intro_text: [
    "Studio Vlnka je salon pro čtyři kadeřnice a jednoho barbera. Nemáme pět stanic za sebou a nehoníme termíny po dvaceti minutách. Na konzultaci je čas, na kávu taky a na váš názor se ptáme dřív, než vezmeme do ruky nůžky.",
    "Studio Vlnka is a salon for four stylists and one barber. There is no row of five chairs and no twenty-minute turnover. There is time to talk, time for coffee, and we ask what you think before we pick up the scissors.",
  ],
  story_title: ["Začalo to jedním křeslem.", "It started with one chair."],
  story_lead: [
    "Klára otevřela salon v roce 2016 v podnájmu se dvěma zrcadly a jednou lampou. Dnes máme čtyři křesla, ale stejné pravidlo: nikdy nebrat víc klientů, než zvládneme pořádně.",
    "Klára opened the salon in 2016 in a sublet with two mirrors and one lamp. Today there are four chairs, but the same rule: never take on more clients than we can do properly.",
  ],
  story_body: [
    "Dům na Veveří je starý, s vysokými okny a schody, které vržou. Nechali jsme mu jeho podobu a přidali jen to, co práci pomáhá: pořádné umyvadlo, tiché fény a regál, který není přeplněný. Všechny barvy mícháme ručně a snažíme se, aby vlasy odcházely zdravější než přišly.",
    "The house on Veveří is old, with tall windows and stairs that creak. We kept its character and added only what helps the work: a proper basin, quiet dryers and a shelf that is not overcrowded. Every colour is mixed by hand, and we try to send hair out healthier than it came in.",
  ],
  gallery_note: [
    "Ilustrační obrázky. Nejde o skutečné fotografie salonu ani klientek.",
    "Illustrative artwork. Not actual photographs of the salon or its clients.",
  ],
  location_note: [
    "Poloha je demonstrační. Skutečná adresa by byla doplněna před spuštěním.",
    "The location is demonstrative. The real address would be added before launch.",
  ],
  cta_title: ["Najděte si termín, který vám sedne.", "Find a time that suits you."],
  cta_text: [
    "Rezervace je v tomto demu pouze ukázková. Žádná platba neprobíhá a potvrzení nezakládá skutečný termín.",
    "Booking in this demo is illustrative only. No payment is taken and a confirmation does not create a real appointment.",
  ],
};

const REVIEWS = [
  {
    author: "Lucie",
    service: "Balayage",
    rating: 5,
    text_cs:
      "Poprvé, co mi barva po měsíci nevypadá jako omyl. Klára si dala čas na konzultaci a ukázala mi, co dělat doma, aby přechod vydržel.",
    text_en:
      "The first time my colour still looks right after a month. Klára took time to consult and showed me what to do at home so the blend lasts.",
    visit_date: "2026-09-12",
    source: "Ukázková recenze",
  },
  {
    author: "Petr",
    service: "Pánský střih",
    rating: 5,
    text_cs:
      "Objednal jsem se na poslední chvíli a přesto to nebylo ve spěchu. Marek stříhá přesně a vysvětlí, jak to udržet.",
    text_en:
      "I booked at short notice and it still never felt rushed. Marek cuts precisely and explains how to keep it up.",
    visit_date: "2026-10-03",
    source: "Ukázková recenze",
  },
  {
    author: "Hana",
    service: "Dámský střih",
    rating: 5,
    text_cs:
      "Konečně střih, který zvládnu usušit sama. Tereza pochopila, že nechci trávit ráno půl hodiny u zrcadla.",
    text_en:
      "Finally a cut I can dry myself. Tereza understood that I do not want to spend half an hour in front of the mirror.",
    visit_date: "2026-08-21",
    source: "Ukázková recenze",
  },
  {
    author: "Markéta",
    service: "Tónování a lesk",
    rating: 4,
    text_cs:
      "Milý salon a příjemná atmosféra. Tónování mi sedlo, jen bych ocenila delší masáž hlavy.",
    text_en:
      "A lovely salon with a calm atmosphere. The gloss was just right; I would only have liked a longer scalp massage.",
    visit_date: "2026-07-30",
    source: "Ukázková recenze",
  },
  {
    author: "Jakub",
    service: "Střih + foukaná",
    rating: 5,
    text_cs:
      "Přišel jsem s fotkou a odešel s něčím, co mi opravdu sluší. Bez zbytečných řečí, ale s jasným vysvětlením.",
    text_en:
      "I came with a photo and left with something that actually suits me. No small talk for its own sake, but a clear explanation.",
    visit_date: "2026-06-18",
    source: "Ukázková recenze",
  },
  {
    author: "Iva",
    service: "Dětský střih",
    rating: 5,
    text_cs:
      "Dcera se poprvé nechala ostříhat bez pláče. Ema měla nekonečnou trpělivost a ještě stihla poradit s culíkem.",
    text_en:
      "My daughter let someone cut her hair without crying for the first time. Ema was endlessly patient and still had time to advise on a ponytail.",
    visit_date: "2026-05-09",
    source: "Ukázková recenze",
  },
];

const SETTINGS: Record<string, string> = {
  open_min: "540",
  close_min: "1080",
  slot_step_min: "15",
  booking_horizon_days: "60",
  min_lead_minutes: "120",
  contact_email: "ahoj@studiovlnka.demo",
  contact_phone: "+420 600 000 000",
  address: "Veveří 42, 602 00 Brno",
  instagram: "@studiovlnka.demo",
  map_lat: "49.2079",
  map_lng: "16.5950",
  booking_mode: "demo",
  demo_banner: "1",
};

export function openDb(dbPath = process.env.DB_PATH || "./data/studio-vlnka.db"): Db {
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  if (dbPath !== ":memory:") db.exec("PRAGMA journal_mode = WAL;");
  db.exec(SCHEMA);
  seed(db);
  return db;
}

function seed(db: Db) {
  const serviceCount = (db.prepare("SELECT COUNT(*) AS n FROM services").get() as { n: number }).n;
  if (serviceCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO services
        (slug, name_cs, name_en, desc_cs, desc_en, category, duration_min, price_cents,
         image, active, sort, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,1,?,?,?)`);
    for (const s of SERVICES) {
      stmt.run(
        s.slug, s.name_cs, s.name_en, s.desc_cs, s.desc_en, s.category,
        s.duration_min, s.price_cents, s.image, s.sort, now(), now()
      );
    }
  }

  const stylistCount = (db.prepare("SELECT COUNT(*) AS n FROM stylists").get() as { n: number }).n;
  if (stylistCount === 0) {
    const insertStylist = db.prepare(`
      INSERT INTO stylists
        (slug, name, role_cs, role_en, bio_cs, bio_en, image, active, sort, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,1,?,?,?)`);
    const insertHours = db.prepare(
      "INSERT INTO working_hours (stylist_id, weekday, start_min, end_min) VALUES (?,?,?,?)"
    );
    const insertLink = db.prepare(
      `INSERT INTO stylist_services (stylist_id, service_id)
       SELECT ?, id FROM services WHERE slug = ?`
    );
    for (const s of STYLISTS) {
      const result = insertStylist.run(
        s.slug, s.name, s.role_cs, s.role_en, s.bio_cs, s.bio_en, s.image, s.sort, now(), now()
      );
      const id = Number(result.lastInsertRowid);
      for (const [weekday, start, end] of HOURS[s.slug] ?? []) {
        insertHours.run(id, weekday, start, end);
      }
      for (const slug of s.services) insertLink.run(id, slug);
    }
  }

  const contentCount = (db.prepare("SELECT COUNT(*) AS n FROM content").get() as { n: number }).n;
  if (contentCount === 0) {
    const stmt = db.prepare("INSERT INTO content (key, value_cs, value_en, updated_at) VALUES (?,?,?,?)");
    for (const [key, [cs, en]] of Object.entries(CONTENT)) stmt.run(key, cs, en, now());
  }

  const reviewCount = (db.prepare("SELECT COUNT(*) AS n FROM reviews").get() as { n: number }).n;
  if (reviewCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO reviews (author, service, rating, text_cs, text_en, visit_date, source, published, demo, created_at)
      VALUES (?,?,?,?,?,?,?,1,1,?)`);
    for (const r of REVIEWS) {
      stmt.run(r.author, r.service, r.rating, r.text_cs, r.text_en, r.visit_date, r.source, now());
    }
  }

  const settingsCount = (db.prepare("SELECT COUNT(*) AS n FROM settings").get() as { n: number }).n;
  if (settingsCount === 0) {
    const stmt = db.prepare("INSERT INTO settings (key, value) VALUES (?,?)");
    for (const [key, value] of Object.entries(SETTINGS)) stmt.run(key, value);
  }

  const userCount = (db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number }).n;
  if (userCount === 0) {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured before the first startup.");
    }
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    db.prepare(
      "INSERT INTO users (email, password_hash, name, role, active, created_at) VALUES (?,?,?,?,1,?)"
    ).run(email, hashPassword(password), "Provozovatel", "admin", now());
  }
}
