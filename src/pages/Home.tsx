import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Coffee,
  ConciergeBell,
  Luggage,
  MapPin,
  Sparkles,
  Sun,
  UtensilsCrossed,
  WashingMachine,
  Wifi,
} from "lucide-react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { useSite } from "../lib/site";
import { usePageMeta } from "../lib/seo";
import { GALLERY } from "../lib/images";
import type { Room } from "../lib/types";
import BookingBar from "../components/BookingBar";
import RoomCard from "../components/RoomCard";
import ReviewsSection from "../components/ReviewsSection";
import FaqSection from "../components/FaqSection";
import ContactForm from "../components/ContactForm";
import NewsletterForm from "../components/NewsletterForm";
import LocationMap from "../components/LocationMap";
import Lightbox from "../components/Lightbox";

const STRIP_INDEXES = [1, 2, 8, 4];

const AMENITIES = [
  {
    Icon: Wifi,
    cs: "Wi-Fi, které funguje",
    en: "Wi-Fi that works",
    csText: "Vlákno v celém domě, i na terase.",
    enText: "Fibre throughout the house, terrace included.",
  },
  {
    Icon: Coffee,
    cs: "Káva celý den",
    en: "Coffee all day",
    csText: "Z kávovaru v kuchyni, kdykoli se probudíte.",
    enText: "From the kitchen machine, whenever you wake.",
  },
  {
    Icon: UtensilsCrossed,
    cs: "Sdílená kuchyně",
    en: "Shared kitchen",
    csText: "Dvě lednice, mramorová deska a dost místa.",
    enText: "Two fridges, a marble worktop and room to cook.",
  },
  {
    Icon: Sun,
    cs: "Terasa",
    en: "Terrace",
    csText: "Snídaně venku, večer sklenka vína.",
    enText: "Breakfast outside, a glass of wine at night.",
  },
  {
    Icon: WashingMachine,
    cs: "Pračka a sušička",
    en: "Washer and dryer",
    csText: "Pro dlouhé pobyty i nepředvídané situace.",
    enText: "For long stays and unforeseen situations.",
  },
  {
    Icon: Luggage,
    cs: "Úschova zavazadel",
    en: "Luggage storage",
    csText: "V den příjezdu i odjezdu, bez poplatku.",
    enText: "On arrival and departure day, no charge.",
  },
  {
    Icon: Bike,
    cs: "Půjčení kol",
    en: "Bike hire",
    csText: "Dvě městská kola přímo v domě.",
    enText: "Two city bikes right in the house.",
  },
  {
    Icon: ConciergeBell,
    cs: "Lidé na místě",
    en: "People on site",
    csText: "Rádi poradíme, kam na snídani i večeři.",
    enText: "We will tell you where to eat, morning and night.",
  },
];

export default function Home() {
  const { t, lang, pick } = useI18n();
  const { contentValue } = useSite();
  usePageMeta(
    lang === "cs"
      ? "Primavera Hostel — boutique hostel v Barceloně"
      : "Primavera Hostel — a boutique hostel in Barcelona",
    lang === "cs"
      ? "Malý boutique hostel v Eixample pár kroků od Sagrady Família. Ukázkový rezervační web s funkčním demo tokem."
      : "A small boutique hostel in Eixample, a few steps from Sagrada Familia. A demonstration booking site with a working demo flow."
  );

  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    api<{ rooms: Room[] }>("/api/rooms")
      .then((data) => {
        if (alive) setRooms(data.rooms.slice(0, 3));
      })
      .catch(() => {
        /* preview is optional */
      })
      .finally(() => {
        if (alive) setRoomsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const galleryImages = useMemo(
    () =>
      GALLERY.map((image) => ({
        src: image.src,
        caption: pick(image.cs, image.en),
        alt: pick(image.altCs, image.altEn),
      })),
    [pick]
  );

  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <img
            src="/images/hero.webp"
            alt={
              lang === "cs"
                ? "Klidný dvůr se starými zdmi, rostlinami a ranním světlem"
                : "A quiet courtyard with old walls, plants and morning light"
            }
            fetchPriority="high"
          />
        </div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              {contentValue("hero_eyebrow", t("home.heroEyebrow"))}
            </span>
            <h1 className="display hero-title">
              {contentValue("hero_title", t("home.heroTitle"))}
            </h1>
            <p className="hero-lead">{contentValue("hero_lead", t("home.heroLead"))}</p>
            <div className="hero-meta">
              <span>
                <MapPin size={14} /> Eixample, Barcelona
              </span>
              <span>{lang === "cs" ? "6 typů pokojů" : "6 room types"}</span>
              <span>{lang === "cs" ? "8 minut k Sagradě" : "8 minutes to Sagrada"}</span>
            </div>
          </div>
        </div>
        <a href="#intro" className="hero-scroll">
          {t("home.scroll")}
        </a>
      </section>

      <div className="booking-wrap" id="booking">
        <div className="container">
          <BookingBar id="home-booking" />
        </div>
      </div>

      <section className="section" id="intro">
        <div className="container">
          <div className="split">
            <div>
              <span className="eyebrow">{t("home.introEyebrow")}</span>
              <h2 className="display mt-2">
                {contentValue("intro_title", t("home.introTitle"))}
              </h2>
              <p className="lead mt-3">{contentValue("intro_text", t("home.introText"))}</p>
              <Link to="/#story" className="text-link mt-3">
                {t("home.introCta")} <ArrowRight size={15} />
              </Link>
            </div>
            <div className="story-figure">
              <img
                src="/images/lounge.webp"
                alt={
                  lang === "cs"
                    ? "Obývací pokoj s vlněným kobercem, knihami a starožitným nábytkem"
                    : "A living room with a wool rug, books and antique furniture"
                }
                loading="lazy"
              />
            </div>
          </div>

          <div className="stats-strip mt-5">
            <div className="stat">
              <strong>6</strong>
              <span>{t("home.stat1")}</span>
            </div>
            <div className="stat">
              <strong>4</strong>
              <span>{t("home.stat2")}</span>
            </div>
            <div className="stat">
              <strong>8</strong>
              <span>{t("home.stat3")}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream-deep">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t("home.galleryEyebrow")}</span>
              <h2 className="display mt-2">{t("home.galleryTitle")}</h2>
            </div>
            <div className="section-head-actions">
              <div>
                <p className="lead text-small" style={{ maxWidth: "38ch" }}>
                  {t("home.galleryText")}
                </p>
                <Link to="/gallery" className="text-link mt-2">
                  {t("home.galleryOpen")} <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>

          <div className="strip">
            {STRIP_INDEXES.map((index) => {
              const image = GALLERY[index];
              if (!image) return null;
              return (
                <button
                  key={image.src}
                  type="button"
                  className="strip-item"
                  onClick={() => setLightbox(index)}
                  aria-label={`${pick(image.cs, image.en)} — otevřít fotografii`}
                >
                  <img
                    src={image.src}
                    alt={pick(image.altCs, image.altEn)}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              );
            })}
          </div>
          <p className="text-small text-muted mt-2">{t("home.galleryNote")}</p>
        </div>
      </section>

      <section className="section" id="rooms">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t("home.roomsEyebrow")}</span>
              <h2 className="display mt-2">{t("home.roomsTitle")}</h2>
            </div>
            <div className="section-head-actions">
              <div>
                <p className="lead text-small" style={{ maxWidth: "38ch" }}>
                  {t("home.roomsText")}
                </p>
                <Link to="/rooms" className="text-link mt-2">
                  {t("home.roomsCta")} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>

          {roomsLoading ? (
            <div className="room-grid">
              {[1, 2, 3].map((key) => (
                <div key={key} className="skeleton" style={{ height: 420 }} />
              ))}
            </div>
          ) : (
            <div className="room-grid">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t("home.amenitiesEyebrow")}</span>
              <h2 className="display mt-2">{t("home.amenitiesTitle")}</h2>
            </div>
            <div className="section-head-actions">
              <p className="lead text-small" style={{ maxWidth: "38ch" }}>
                {t("home.amenitiesText")}
              </p>
            </div>
          </div>
          <div className="amenity-grid">
            {AMENITIES.map(({ Icon, cs, en, csText, enText }) => (
              <div className="amenity" key={cs}>
                <Icon size={20} strokeWidth={1.6} />
                <div>
                  <strong>{pick(cs, en)}</strong>
                  <span>{pick(csText, enText)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="quote-band">
        <div className="container">
          <Sparkles size={22} style={{ color: "rgba(248,243,233,.4)", marginBottom: 20 }} />
          <blockquote>
            {lang === "cs"
              ? "„Nejlepší část Barcelony začíná ve chvíli, kdy zavřete dveře od ulice.“"
              : "“The best part of Barcelona begins the moment you close the street door.”"}
          </blockquote>
          <cite>{lang === "cs" ? "Poznámka hostitelů" : "A note from your hosts"}</cite>
        </div>
      </section>

      <section className="section" id="location">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t("home.locationEyebrow")}</span>
              <h2 className="display mt-2">{t("home.locationTitle")}</h2>
            </div>
            <div className="section-head-actions">
              <p className="lead text-small" style={{ maxWidth: "38ch" }}>
                {t("home.locationText")}
              </p>
            </div>
          </div>

          <div className="split" style={{ alignItems: "start" }}>
            <div>
              <LocationMap />
              <p className="text-small text-muted mt-2">{t("home.locationNote")}</p>
            </div>
            <div>
              <h3 className="display">{lang === "cs" ? "Všechno pěšky." : "All on foot."}</h3>
              <p className="lead mt-2">
                {lang === "cs"
                  ? "Ráno do pekárny, odpoledne k Gaudímu, večer na tapas. Auto tu nepotřebujete a metro je stejně blízko."
                  : "Bakery in the morning, Gaudí in the afternoon, tapas at night. You will not need a car, and the metro is just as close."}
              </p>
              <div className="distance-list mt-3">
                {[
                  ["Sagrada Familia", "650 m · 8 min"],
                  ["Metro L2 / L5", "300 m · 4 min"],
                  ["Mercat de la Sagrada", "700 m · 9 min"],
                  ["Parc de la Sagrada Familia", "800 m · 10 min"],
                  ["Passeig de Gràcia", "1,9 km · 24 min"],
                ].map(([name, distance]) => (
                  <div className="distance-row" key={name}>
                    <span>{name}</span>
                    <span>{distance}</span>
                  </div>
                ))}
              </div>
              <a
                className="text-link mt-3"
                href="https://www.google.com/maps/dir/?api=1&origin=41.3985,2.1740&destination=41.4036,2.1744&travelmode=walking"
                target="_blank"
                rel="noopener noreferrer"
              >
                {lang === "cs" ? "Otevřít v Mapách" : "Open in Maps"} <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream-deep" id="story">
        <div className="container">
          <div className="split">
            <div className="story-figure">
              <img
                src="/images/tiles.webp"
                alt={
                  lang === "cs"
                    ? "Detail původních hydraulických dlaždic v domě"
                    : "A detail of the house's original hydraulic tiles"
                }
                loading="lazy"
              />
            </div>
            <div>
              <span className="eyebrow">{t("home.storyEyebrow")}</span>
              <h2 className="display mt-2">{contentValue("story_title", t("home.storyTitle"))}</h2>
              <p className="lead mt-3">
                {contentValue("story_lead", t("home.storyLead"))}
              </p>
              <blockquote className="story-quote">
                {lang === "cs"
                  ? "„Nechtěli jsme hotel. Chtěli jsme dům, do kterého se budete chtít vracet.“"
                  : "“We did not want a hotel. We wanted a house you would want to return to.”"}
              </blockquote>
              <div className="prose">
                <p>{contentValue("story_body", t("home.storyBody"))}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t("home.reviewsEyebrow")}</span>
              <h2 className="display mt-2">{t("home.reviewsTitle")}</h2>
            </div>
            <div className="section-head-actions">
              <p className="lead text-small" style={{ maxWidth: "38ch" }}>
                {t("home.reviewsText")}
              </p>
            </div>
          </div>
          <ReviewsSection />
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <div className="split" style={{ alignItems: "start" }}>
            <div>
              <span className="eyebrow">{t("home.faqEyebrow")}</span>
              <h2 className="display mt-2">{t("home.faqTitle")}</h2>
              <p className="lead mt-3" style={{ maxWidth: "34ch" }}>
                {lang === "cs"
                  ? "Kdyby něco chybělo, napište nám. Odpovídáme obvykle do jednoho pracovního dne."
                  : "If something is missing, write to us. We usually reply within one working day."}
              </p>
            </div>
            <FaqSection />
          </div>
        </div>
      </section>

      <section className="section section-cream-deep" id="contact">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t("home.contactEyebrow")}</span>
              <h2 className="display mt-2">{t("home.contactTitle")}</h2>
            </div>
            <div className="section-head-actions">
              <p className="lead text-small" style={{ maxWidth: "38ch" }}>
                {t("home.contactText")}
              </p>
            </div>
          </div>
          <div className="contact-grid">
            <div>
              <div className="contact-facts">
                <div className="contact-fact">
                  <MapPin size={18} />
                  <div>
                    <strong>{lang === "cs" ? "Adresa" : "Address"}</strong>
                    <span>Carrer de Mallorca 00, 08013 Barcelona</span>
                  </div>
                </div>
                <div className="contact-fact">
                  <Coffee size={18} />
                  <div>
                    <strong>{lang === "cs" ? "Příjezd / odjezd" : "Check-in / out"}</strong>
                    <span>15:00 / 11:00</span>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <h3 className="display" style={{ fontSize: "1.3rem" }}>
                  {t("home.newsletterTitle")}
                </h3>
                <p className="text-small text-muted mt-1" style={{ marginBottom: 14 }}>
                  {t("home.newsletterText")}
                </p>
                <NewsletterForm />
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>

      {lightbox !== null ? (
        <Lightbox
          images={galleryImages}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onIndexChange={setLightbox}
        />
      ) : null}
    </>
  );
}
