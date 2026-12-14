import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { useI18n } from "../lib/i18n";

export default function SalonHero() {
  const { lang } = useI18n();
  const cs = lang === "cs";

  return (
    <section className="salon-hero" id="home" aria-label={cs ? "Úvodní strana Studia Vlnka" : "Studio Vlnka homepage hero"}>
      <div className="salon-hero-media">
        <img
          src="/images/studio-interior-reference.jpg"
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="async"
          aria-hidden="true"
        />
        <div className="salon-hero-overlay" />
      </div>

      <header className="salon-hero-header">
        <div className="hero-header-inner">
          <Link to="/" className="salon-hero-brand" aria-label="Studio Vlnka — kadeřnictví v Brně">
            <span className="brand-mark" aria-hidden="true">SV</span>
            <span className="brand-word">
              <span className="brand-name">STUDIO VLNKA</span>
              <span className="brand-sub">KADEŘNICTVÍ</span>
            </span>
          </Link>

          <nav className="salon-hero-nav" aria-label={cs ? "Hlavní navigace" : "Main navigation"}>
            <Link to="/" className="nav-active">{cs ? "Úvod" : "Home"}</Link>
            <Link to="/#services">{cs ? "Služby" : "Services"}</Link>
            <Link to="/#pricing">{cs ? "Ceník" : "Prices"}</Link>
            <Link to="/#about">{cs ? "O nás" : "About"}</Link>
            <Link to="/gallery">{cs ? "Galerie" : "Gallery"}</Link>
            <Link to="/contact">{cs ? "Kontakt" : "Contact"}</Link>
          </nav>

          <Link to="/booking" className="hero-book">
            {cs ? "Rezervace termínu →" : "Reserve your visit →"}
          </Link>
        </div>
      </header>

      <div className="container salon-hero-copy">
        <p className="salon-hero-eyebrow">PREMIUM BARBER SHOP</p>
        <h1 className="salon-hero-title">
          {cs ? (
            <>
              Styl, který<br />
              <i>podtrhne Vás.</i>
            </>
          ) : (
            <>
              Style that<br />
              <i>lets you shine.</i>
            </>
          )}
        </h1>
        <p className="salon-hero-lead">
          {cs
            ? "Profesionální kadeřnictví a barber služby v moderním stylu."
            : "Professional hairdressing and barber services in a modern style."}
        </p>
        <div className="salon-hero-actions">
          <Link className="salon-hero-cta" to="/booking">
            {cs ? "Rezervovat termín →" : "Book your visit →"}
          </Link>
          <Link className="salon-hero-video" to="/gallery">
            <span className="video-icon" aria-hidden="true"><Play size={16} fill="currentColor" /></span>
            {cs ? "Přehrát video" : "Watch video"}
          </Link>
        </div>
      </div>
    </section>
  );
}
