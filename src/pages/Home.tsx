import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock3, MessageCircle, Scissors, Sparkles } from "lucide-react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";
import type { Service, Stylist } from "../lib/types";
import { Marquee } from "../components/ui/marquee";
import ImmersiveSalonScene from "../components/ImmersiveSalonScene";

const money = (cents: number, en: boolean) =>
  new Intl.NumberFormat(en ? "en-GB" : "cs-CZ", {
    style: "currency",
    currency: "CZK",
    maximumFractionDigits: 0,
  }).format(cents / 100);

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

  return (
    <div className="salon-home">
      <ImmersiveSalonScene lang={en ? "en" : "cs"} />

      <section className="salon-intro section" id="about">
        <div className="container salon-intro-grid">
          <div className="salon-intro-heading">
            <p className="eyebrow">{en ? "Welcome to Studio Vlnka" : "Vítejte ve Studiu Vlnka"}</p>
            <h2 className="display">
              {en ? <>A little space<br />to feel like <i>you.</i></> : <>Místo, kde<br />můžete být <i>svá.</i></>}
            </h2>
            <span className="salon-intro-index">BRNO <i>·</i> VEVEŘÍ</span>
          </div>
          <div className="intro-copy">
            <p>
              {en
                ? "We believe a great haircut starts with listening. Tell us what you love, what you don't, and how much time you want to spend styling at home. We'll take it from there."
                : "Věříme, že dobrý střih začíná nasloucháním. Řekněte nám, co máte rádi, co vám nesedí a kolik času chcete ráno věnovat úpravě vlasů. O zbytek se postaráme."}
            </p>
            <Link className="text-link" to="/contact">
              {en ? "A little more about the studio" : "Více o studiu a kontakt"}<ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="salon-ticker" aria-label={en ? "Salon values" : "Hodnoty salonu"}>
        <Marquee pauseOnHover className="salon-marquee">
          {(en
            ? ["CARE THAT LISTENS", "GOOD HAIR, NO RUSH", "MADE FOR YOUR EVERYDAY", "A LITTLE TIME FOR YOU"]
            : ["PÉČE, KTERÁ NASLOUCHÁ", "DOBRÉ VLASY BEZ SPĚCHU", "STŘIH PRO VÁŠ KAŽDÝ DEN", "CHVILKA JEN PRO VÁS"]
          ).map((item, index) => (
            <span className="salon-marquee-item" key={`${item}-${index}`}>{item}<b>✳</b></span>
          ))}
        </Marquee>
      </section>

      <section className="salon-ritual section" id="ritual" aria-labelledby="ritual-title">
        <div className="container">
          <div className="ritual-heading">
            <p className="eyebrow">{en ? "Your visit, your way" : "Návštěva podle vás"}</p>
            <h2 className="display" id="ritual-title">
              {en ? <>Good hair starts<br />with <i>a good conversation.</i></> : <>Dobrý účes začíná<br /><i>dobrým rozhovorem.</i></>}
            </h2>
            <p>{en ? "No one-size-fits-all looks. Just a little time to understand what feels like you." : "Žádné účesy jako přes kopírák. Jen chvíle na to zjistit, co se líbí právě vám."}</p>
          </div>
          <ol className="salon-ritual-list">
            <li className="ritual-step">
              <span className="ritual-index">01 <i>/ 03</i></span>
              <MessageCircle aria-hidden="true" />
              <h3>{en ? "We listen first." : "Nejdřív nasloucháme."}</h3>
              <p>{en ? "Your routine, your references, your questions. We start where you are." : "Vaše každodenní rutina, inspirace i otázky. Začínáme u vás."}</p>
            </li>
            <li className="ritual-step">
              <span className="ritual-index">02 <i>/ 03</i></span>
              <Scissors aria-hidden="true" />
              <h3>{en ? "We make a plan together." : "Plán tvoříme společně."}</h3>
              <p>{en ? "We talk through the cut, colour and upkeep before we pick up the scissors." : "O střihu, barvě i následné péči se domluvíme dřív, než vezmeme do ruky nůžky."}</p>
            </li>
            <li className="ritual-step">
              <span className="ritual-index">03 <i>/ 03</i></span>
              <Sparkles aria-hidden="true" />
              <h3>{en ? "You leave feeling like you." : "Odcházíte pořád sama sebou."}</h3>
              <p>{en ? "A look made for your real life, with simple tips to keep it feeling good." : "Účes pro váš skutečný život a pár jednoduchých tipů, jak si ho užít i doma."}</p>
            </li>
          </ol>
          <div className="ritual-bottom">
            <span>{en ? "A thoughtful little studio in Brno." : "Malé studio v Brně. Osobní přístup bez spěchu."}</span>
            <Link className="text-link text-link-light" to="/booking">
              {en ? "Plan your visit" : "Naplánovat návštěvu"}<ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section salon-services" id="services" aria-labelledby="services-title">
        <div className="container">
          <div className="section-head service-section-heading">
            <div>
              <p className="eyebrow">{en ? "The menu" : "Naše služby"}</p>
              <h2 className="display" id="services-title">{en ? "A little care goes a long way." : "Vlasy v dobrých rukou."}</h2>
              <p className="service-section-lead">
                {en ? "Considered cuts, colour and care, with time set aside for you." : "Střih, barva a péče s časem vyhrazeným právě pro vás."}
              </p>
            </div>
            <Link className="text-link" to="/booking">
              {en ? "Find a time" : "Vybrat termín"}<ArrowRight size={15} />
            </Link>
          </div>

          <div className="salon-services-editorial">
            <div className="salon-service-list" id="pricing">
              {services.length ? services.slice(0, 8).map((service, index) => (
                <article className="service-row" key={service.id}>
                  <span className="service-row-number">{String(index + 1).padStart(2, "0")}</span>
                  <div className="service-row-copy">
                    <h3>{en ? service.nameEn : service.nameCs}</h3>
                    <p>{en ? service.descEn : service.descCs}</p>
                  </div>
                  <span className="service-row-duration"><Clock3 size={14} />{service.durationMin} {en ? "min" : "min"}</span>
                  <span className="service-row-price">{money(service.priceCents, en)}</span>
                  <Link className="service-row-link" to={`/booking?service=${service.slug}`} aria-label={`${en ? "Book" : "Objednat"}: ${en ? service.nameEn : service.nameCs}`}>
                    <ArrowRight size={17} />
                  </Link>
                </article>
              )) : (
                <p className="service-list-fallback">
                  {en ? "Choose a service in the booking flow to see current availability." : "Aktuální nabídku a volné termíny najdete při online objednání."}
                </p>
              )}
            </div>

            <figure className="service-mood">
              <img src="/images/studio-colour.webp" alt={en ? "Illustrative photograph of hair colour and shine" : "Ilustrační fotografie barvy a lesku vlasů"} loading="lazy" />
              <figcaption><span>STŘIH · BARVA · PÉČE</span><small>{en ? "Illustrative salon photography" : "Ilustrační fotografie"}</small></figcaption>
            </figure>
          </div>
          <p className="salon-footnote">
            {en
              ? "Prices are indicative and may vary by hair length and product use. We'll confirm the price during your consultation."
              : "Ceny jsou orientační a mohou se lišit podle délky vlasů a spotřeby materiálu. Přesnou cenu potvrdíme při konzultaci."}
          </p>
        </div>
      </section>

      <section className="salon-quote" aria-label={en ? "Studio Vlnka philosophy" : "Filozofie Studia Vlnka"}>
        <div className="container quote-inner">
          <Sparkles size={24} aria-hidden="true" />
          <p>{en ? "The best style is the one that feels like yours." : "Nejlepší účes je ten, ve kterém jste to pořád vy."}</p>
          <span>STUDIO VLNKA <i>·</i> KADERNICTVÍ</span>
        </div>
      </section>

      <section className="section salon-team" id="team" aria-labelledby="team-title">
        <div className="container salon-team-editorial">
          <figure className="salon-team-photo">
            <img src="/images/studio-styling.webp" alt={en ? "Illustrative photograph of hair care in a salon" : "Ilustrační fotografie péče o vlasy v salonu"} loading="lazy" />
            <figcaption>{en ? "Illustrative photography · Studio Vlnka" : "Ilustrační fotografie · Studio Vlnka"}</figcaption>
          </figure>
          <div className="salon-team-copy">
            <p className="eyebrow">{en ? "The people" : "Lidé za nůžkami"}</p>
            <h2 className="display" id="team-title">{en ? "Good hands. Open ears." : "Šikovné ruce. Otevřené uši."}</h2>
            <p className="team-intro">
              {en ? "Meet the people who make time for your hair, your questions and the little details." : "Poznejte lidi, kteří si udělají čas na vaše vlasy, otázky i malé detaily."}
            </p>
            <div className="salon-team-list">
              {stylists.length ? stylists.map((stylist, index) => (
                <article className="stylist-row" key={stylist.id}>
                  <span className="stylist-row-number">{String(index + 1).padStart(2, "0")}</span>
                  <div className="stylist-row-name">
                    <h3>{stylist.name}</h3>
                    <p>{en ? stylist.roleEn : stylist.roleCs}</p>
                  </div>
                  <p className="stylist-row-bio">{en ? stylist.bioEn : stylist.bioCs}</p>
                </article>
              )) : (
                <p className="service-list-fallback">
                  {en ? "Choose any available stylist when you book." : "Dostupného kadeřníka si vyberete při objednání."}
                </p>
              )}
            </div>
            <Link className="text-link" to="/booking">
              {en ? "Choose your stylist and time" : "Vybrat kadeřníka a termín"}<ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="salon-book-cta" id="booking">
        <div className="container book-cta-inner">
          <div>
            <p className="eyebrow">{en ? "Your chair is waiting" : "Vaše křeslo čeká"}</p>
            <h2 className="display">{en ? <>A little time<br />for <i>yourself.</i></> : <>Chvilka<br /><i>jen pro vás.</i></>}</h2>
          </div>
          <div className="book-cta-copy">
            <p>{en ? "Choose your service, your stylist and a time that suits you. We'll take care of the rest." : "Vyberte službu, kadeřníka a čas, který vám vyhovuje. O zbytek se postaráme."}</p>
            <Link className="btn btn-gold" to="/booking">
              {en ? "Book online" : "Objednat online"}<ArrowRight size={16} />
            </Link>
            <p className="cta-hours"><Clock3 size={15} />{en ? "Mon–Fri 9–18 · Sat by appointment" : "Po–Pá 9–18 · So po domluvě"}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
