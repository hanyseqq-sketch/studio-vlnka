import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Clock3, Scissors, Sparkles, Star } from "lucide-react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";
import type { Service, Stylist } from "../lib/types";

const money = (cents: number) => new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(cents / 100);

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
    <section className="salon-hero">
      <div className="salon-hero-art" aria-hidden="true"><div className="art-sun"/><div className="art-arc"/><span className="art-line art-line-one"/><span className="art-line art-line-two"/><Scissors className="art-scissors" size={45}/><span className="art-flower">✳</span></div>
      <div className="container salon-hero-inner">
        <p className="eyebrow">{en ? "A little salon in Brno" : "Malé kadeřnické studio v Brně"}</p>
        <h1 className="display">{en ? <>Good hair.<br/><i>Good feeling.</i></> : <>Vlasy, ve kterých<br/><i>se cítíte sami sebou.</i></>}</h1>
        <p className="lead">{en ? "Thoughtful cuts, colour and care. A calm chair, a good coffee, and time to get it right." : "Střih, barva a péče s rozmyslem. Klidné křeslo, dobrá káva a dost času, aby výsledek seděl právě vám."}</p>
        <div className="salon-hero-actions"><Link className="btn btn-olive" to="/booking">{en ? "Book an appointment" : "Objednat se"}<ArrowRight size={16}/></Link><a className="text-link" href="#services">{en ? "Explore services" : "Prohlédnout služby"}<ArrowDown size={15}/></a></div>
        <div className="hero-note"><span className="hero-note-mark">V</span><span>{en ? "Studio Vlnka · Brno" : "Studio Vlnka · Brno, Veveří"}</span><span className="hero-note-dot">✦</span><span>{en ? "By appointment" : "Jen na objednání"}</span></div>
      </div>
      <span className="hero-side-note">{en ? "CARE · CRAFT · YOU" : "PÉČE · ŘEMESLO · VY"}</span>
    </section>

    <section className="salon-intro section">
      <div className="container salon-intro-grid"><div><p className="eyebrow">{en ? "Welcome to Studio Vlnka" : "Vítejte ve Studiu Vlnka"}</p><h2 className="display">{en ? <>A little space<br/>to feel like <i>you.</i></> : <>Místo, kde<br/>můžete být <i>svá.</i></>}</h2></div><div className="intro-copy"><p>{en ? "We believe a great haircut starts with listening. Tell us what you love, what you don't, and how much time you want to spend styling at home. We'll take it from there." : "Věříme, že dobrý střih začíná nasloucháním. Řekněte nám, co máte rádi, co vám nesedí a kolik času chcete ráno věnovat úpravě vlasů. O zbytek se postaráme."}</p><a className="text-link" href="#team">{en ? "Meet your stylists" : "Poznejte náš tým"}<ArrowRight size={15}/></a></div></div>
    </section>

    <section className="section salon-services" id="services"><div className="container"><div className="section-head"><div><p className="eyebrow">{en ? "The menu" : "Naše služby"}</p><h2 className="display">{en ? "A little care goes a long way." : "Vlasy v dobrých rukou."}</h2></div><Link className="text-link" to="/booking">{en ? "Find a time" : "Vybrat termín"}<ArrowRight size={15}/></Link></div>
      <div className="salon-service-grid">{services.slice(0, 8).map((service, i) => <article className="salon-service-card" key={service.id}><div className={`service-art service-art-${i % 4}`}><span>{["✂", "◒", "✳", "〰"][i % 4]}</span></div><div className="service-card-body"><div className="service-card-title"><h3>{en ? service.nameEn : service.nameCs}</h3><span>{money(service.priceCents)}</span></div><p>{en ? service.descEn : service.descCs}</p><div className="service-meta"><span><Clock3 size={14}/>{service.durationMin} {en ? "min" : "min"}</span><Link to={`/booking?service=${service.slug}`}>{en ? "Book" : "Objednat"}<ArrowRight size={14}/></Link></div></div></article>)}</div>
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
