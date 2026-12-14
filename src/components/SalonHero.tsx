import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useI18n } from "../lib/i18n";

export default function SalonHero() {
  const { lang, setLang } = useI18n();
  const cs = lang === "cs";

  return (
    <section className="salon-hero" id="home" aria-label={cs ? "Úvodní strana Studia Vlnka" : "Studio Vlnka homepage hero"}>
      <div className="salon-hero-media">
        <img
          src="/images/studio-interior-gold.webp"
          alt={cs ? "Ilustrační fotografie interiéru Studia Vlnka" : "Illustrative photograph of the Studio Vlnka salon interior"}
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
              <span className="brand-sub">{cs ? "KADEŘNICTVÍ" : "HAIRDRESSING"}</span>
            </span>
          </Link>

          <nav className="salon-hero-nav" aria-label={cs ? "Hlavní navigace" : "Main navigation"}>
            <Link to="/#services">{cs ? "Služby" : "Services"}</Link>
            <Link to="/#pricing">{cs ? "Ceník" : "Prices"}</Link>
            <Link to="/#about">{cs ? "O nás" : "About"}</Link>
            <Link to="/contact">{cs ? "Kontakt" : "Contact"}</Link>
          </nav>

          <div className="salon-hero-actions">
            <div className="hero-language" role="group" aria-label={cs ? "Jazyk" : "Language"}>
              <button type="button" aria-pressed={!cs} onClick={() => setLang("cs")}>CS</button>
              <button type="button" aria-pressed={cs} onClick={() => setLang("en")}>EN</button>
            </div>
            <Link to="/booking" className="btn btn-gold hero-book">
              {cs ? "Objednat →" : "Book →"}<span aria-hidden="true"> ↗</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="container salon-hero-copy">
        <h1 className="salon-hero-title">
          {cs ? <>Krása začíná<br /><i>u Vás.</i></> : <>Beauty begins<br /><i>with you.</i></>}
        </h1>
        <p className="salon-hero-subhead">
          {cs ? "PROFESSIONÁLNÍ KADEŘNICTVÍ V MODERNÍM STYLU" : "PROFESSIONAL HAIRDRESSING IN A MODERN STYLE"}
        </p>
        <Link className="btn btn-gold salon-hero-cta" to="/booking">
          {cs ? "Objednat termín" : "Book your visit"}<ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
