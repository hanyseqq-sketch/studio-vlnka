import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Clock3, Heart, MessageCircle, Scissors, Sparkles, Star } from "lucide-react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";
import type { Service, Stylist } from "../lib/types";
import { Marquee } from "../components/ui/marquee";
import HeroHeadline from "../components/HeroHeadline";
const CinematicScroll = lazy(() => import("../components/CinematicScroll"));
const SplitText = lazy(() => import("../components/SplitText"));
const TextEffect = lazy(() => import("../components/motion-primitives/text-effect").then((m) => ({ default: m.TextEffect })));
const Magnetic = lazy(() => import("../components/motion-primitives/magnetic").then((m) => ({ default: m.Magnetic })));

const money = (cents: number) => new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(cents / 100);
const serviceImages = [
  "/images/studio-hero.webp",
  "/images/studio-colour.webp",
  "/images/studio-styling.webp",
  "/images/studio-interior.webp",
];

export default function Home() {
  const { lang } = useI18n();
  const en = lang === "en";
  const [services, setServices] = useState<Service[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  usePageMeta(en ? "Studio Vlnka — hair, made personal" : "Studio Vlnka — kadeřnictví v Brně");
  useEffect(() => {
    api<Service[]>("/api/services").then(setServices).catch(() => undefined);
    api<Stylist[]>("/api/stylists").then(setStylists).catch(() => undefined);
  }, []);

  return <>
    <Suspense fallback={null}><CinematicScroll /></Suspense>
    <section className="salon-hero">
      <picture className="salon-hero-art" aria-hidden="true">
        <img src="/images/studio-hero.webp" alt="" fetchPriority="high" />
      </picture>
      <div className="container salon-hero-inner">
        <Suspense fallback={<span className="eyebrow">{en ? "A little salon in Brno" : "Malé kadeřnické studio v Brně"}</span>}><TextEffect as="span" className="eyebrow" per="word" preset="fade-in-blur">{en ? "A little salon in Brno" : "Malé kadeřnické studio v Brně"}</TextEffect></Suspense>
        <HeroHeadline lang={en ? "en" : "cs"} />
        <p className="lead">{en ? "Thoughtful cuts, colour and care. A calm chair, a good coffee, and time to get it right." : "Střih, barva a péče s rozmyslem. Klidné křeslo, dobrá káva a dost času, aby výsledek seděl právě vám."}</p>
        <div className="salon-hero-actions"><Suspense fallback={<Link className="btn btn-olive" to="/booking">{en ? "Book an appointment" : "Objednat se"}<ArrowRight size={16}/></Link>}><Magnetic actionArea="parent"><Link className="btn btn-olive" to="/booking">{en ? "Book an appointment" : "Objednat se"}<ArrowRight size={16}/></Link></Magnetic></Suspense><a className="text-link" href="#services">{en ? "Explore services" : "Prohlédnout služby"}<ArrowDown size={15}/></a></div>
        <div className="hero-note"><span className="hero-note-mark">V</span><span>{en ? "Studio Vlnka · Brno" : "Studio Vlnka · Brno, Veveří"}</span><span className="hero-note-dot">✦</span><span>{en ? "By appointment" : "Jen na objednání"}</span></div>
      </div>
      <span className="hero-side-note">{en ? "CARE · CRAFT · YOU" : "PÉČE · ŘEMESLO · VY"}</span>
    </section>

    <section className="salon-intro section">
      <div className="container salon-intro-grid"><div><p className="eyebrow">{en ? "Welcome to Studio Vlnka" : "Vítejte ve Studiu Vlnka"}</p><h2 className="display">{en ? <>A little space<br/>to feel like <i>you.</i></> : <>Místo, kde<br/>můžete být <i>svá.</i></>}</h2></div><div className="intro-copy"><p>{en ? "We believe a great haircut starts with listening. Tell us what you love, what you don't, and how much time you want to spend styling at home. We'll take it from there." : "Věříme, že dobrý střih začíná nasloucháním. Řekněte nám, co máte rádi, co vám nesedí a kolik času chcete ráno věnovat úpravě vlasů. O zbytek se postaráme."}</p><a className="text-link" href="#team">{en ? "Meet your stylists" : "Poznejte náš tým"}<ArrowRight size={15}/></a></div></div>
    </section>

    <section className="salon-ticker" aria-label={en ? "Salon values" : "Hodnoty salonu"}><Marquee pauseOnHover className="salon-marquee">{(en?["CARE THAT LISTENS","GOOD HAIR, NO RUSH","MADE FOR YOUR EVERYDAY","A LITTLE TIME FOR YOU"]:["PÉČE, KTERÁ NASLOUCHÁ","DOBRÉ VLASY BEZ SPĚCHU","STŘIH PRO VÁŠ KAŽDÝ DEN","CHVILKA JEN PRO VÁS"]).map((item,i)=><span className="salon-marquee-item" key={`${item}-${i}`}>{item}<b>✳</b></span>)}</Marquee></section>

    <section className="salon-ritual section" aria-labelledby="ritual-title"><div className="container"><div className="ritual-heading"><p className="eyebrow">{en ? "Your visit, your way" : "Návštěva podle vás"}</p><h2 className="display" id="ritual-title">{en ? <>Good hair starts<br/>with <i>a good conversation.</i></> : <>Dobrý účes začíná<br/><i>dobrým rozhovorem.</i></>}</h2><p>{en ? "No one-size-fits-all looks. Just a little time to understand what feels like you." : "Žádné účesy jako přes kopírák. Jen chvíle na to zjistit, co se líbí právě vám."}</p></div><div className="ritual-grid"><article className="ritual-card"><span className="ritual-index">01 <i>/ 03</i></span><MessageCircle aria-hidden="true"/><h3>{en ? "We listen first." : "Nejdřív nasloucháme."}</h3><p>{en ? "Your routine, your references, your questions. We start where you are." : "Vaše každodenní rutina, inspirace i otázky. Začínáme u vás."}</p></article><article className="ritual-card"><span className="ritual-index">02 <i>/ 03</i></span><Scissors aria-hidden="true"/><h3>{en ? "We make a plan together." : "Plán tvoříme společně."}</h3><p>{en ? "We talk through the cut, colour and upkeep before we pick up the scissors." : "O střihu, barvě i následné péči se domluvíme dřív, než vezmeme do ruky nůžky."}</p></article><article className="ritual-card"><span className="ritual-index">03 <i>/ 03</i></span><Heart aria-hidden="true"/><h3>{en ? "You leave feeling like you." : "Odcházíte pořád sama sebou."}</h3><p>{en ? "A look made for your real life, with simple tips to keep it feeling good." : "Účes pro váš skutečný život a pár jednoduchých tipů, jak si ho užít i doma."}</p></article></div><div className="ritual-bottom"><span>{en ? "A thoughtful little studio in Brno." : "Malé studio v Brně. Osobní přístup bez spěchu."}</span><Link className="text-link text-link-light" to="/booking">{en ? "Plan your visit" : "Naplánovat návštěvu"}<ArrowRight size={15}/></Link></div></div></section>

    <section className="section salon-services" id="services"><div className="container"><div className="section-head"><div><p className="eyebrow">{en ? "The menu" : "Naše služby"}</p><Suspense fallback={<h2 className="display salon-split-heading">{en ? "A little care goes a long way." : "Vlasy v dobrých rukou."}</h2>}><SplitText text={en ? "A little care goes a long way." : "Vlasy v dobrých rukou."} className="display salon-split-heading" tag="h2" splitType="words" effect="blur" trigger="load" delay={45} textAlign="left"/></Suspense></div><Link className="text-link" to="/booking">{en ? "Find a time" : "Vybrat termín"}<ArrowRight size={15}/></Link></div>
      <div className="salon-service-grid">{services.slice(0, 8).map((service, i) => <article className="salon-service-card" key={service.id}><div className={`service-art service-art-${i % 4}`}><img src={serviceImages[i % serviceImages.length]} alt="" loading="lazy" /><span aria-hidden="true">{["01", "02", "03", "04"][i % 4]}</span></div><div className="service-card-body"><div className="service-card-title"><h3>{en ? service.nameEn : service.nameCs}</h3><span>{money(service.priceCents)}</span></div><p>{en ? service.descEn : service.descCs}</p><div className="service-meta"><span><Clock3 size={14}/>{service.durationMin} {en ? "min" : "min"}</span><Link to={`/booking?service=${service.slug}`}>{en ? "Book" : "Objednat"}<ArrowRight size={14}/></Link></div></div></article>)}</div>
      {!services.length && <div className="salon-service-grid">{[1,2,3,4].map(n=><div className="salon-service-card skeleton" key={n}/>)}</div>}
      <p className="salon-footnote">{en ? "Prices are indicative and may vary by hair length and product use. We'll confirm the price during your consultation." : "Ceny jsou orientační a mohou se lišit podle délky vlasů a spotřeby materiálu. Přesnou cenu potvrdíme při konzultaci."}</p>
    </div></section>

    <section className="salon-quote"><div className="container quote-inner"><Sparkles size={24}/><p>{en ? "The best style is the one that feels like yours." : "Nejlepší účes je ten, ve kterém jste to pořád vy."}</p><span>STUDIO VLNKA</span></div></section>

    <section className="section salon-team" id="team"><div className="container"><div className="section-head"><div><p className="eyebrow">{en ? "The people" : "Lidé za nůžkami"}</p><h2 className="display">{en ? "Meet your stylists." : "Poznejte náš tým."}</h2></div><span className="team-note">{en ? "Good hands. Open ears." : "Šikovné ruce. Otevřené uši."}</span></div>
      <div className="salon-team-grid">{stylists.map((stylist, i)=><article className="stylist-card" key={stylist.id}><div className={`stylist-art stylist-art-${i%4}`}><span>{stylist.name.split(" ").map(n=>n[0]).slice(0,2).join("")}</span><small>{["✳","〰","✦","✿"][i%4]}</small></div><p className="eyebrow">{en ? stylist.roleEn : stylist.roleCs}</p><h3>{stylist.name}</h3><p>{en ? stylist.bioEn : stylist.bioCs}</p></article>)}</div>
    </div></section>

    <section className="salon-book-cta" id="booking"><div className="container book-cta-inner"><div><p className="eyebrow">{en ? "Your chair is waiting" : "Vaše křeslo čeká"}</p><h2 className="display">{en ? <>A little time<br/>for <i>yourself.</i></> : <>Chvilka<br/><i>jen pro vás.</i></>}</h2></div><div><p>{en ? "Choose your service, your stylist and a time that suits you. We'll take care of the rest." : "Vyberte službu, kadeřníka a čas, který vám vyhovuje. O zbytek se postaráme."}</p><Link className="btn btn-olive" to="/booking">{en ? "Book online" : "Objednat online"}<ArrowRight size={16}/></Link><p className="cta-hours"><Star size={15} fill="currentColor"/> {en ? "Mon–Fri 9–18 · Sat by appointment" : "Po–Pá 9–18 · So po domluvě"}</p></div></div></section>
  </>;
}
