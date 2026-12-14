import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Play, X } from "lucide-react";
import { useI18n } from "../lib/i18n";

export default function SalonHero() {
  const { lang, setLang } = useI18n();
  const cs = lang === "cs";
  const [videoOpen, setVideoOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!videoOpen && !menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setVideoOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [videoOpen, menuOpen]);

  const links = [
    { href: "/#home", text: cs ? "Úvod" : "Home" },
    { href: "/#services", text: cs ? "Služby" : "Services" },
    { href: "/#pricing", text: cs ? "Ceník" : "Prices" },
    { href: "/#about", text: cs ? "O nás" : "About" },
    { href: "/gallery", text: cs ? "Galerie" : "Gallery" },
    { href: "/contact", text: cs ? "Kontakt" : "Contact" },
  ];

  return (
    <section className="salon-hero" id="home" aria-label={cs ? "Úvodní strana Studia Vlnka" : "Studio Vlnka homepage hero"}>
      <div className="salon-hero-media" aria-hidden="true">
        <img
          src="/images/studio-interior-reference.jpg"
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="async"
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
            {links.map((link) => <Link key={link.href} to={link.href}>{link.text}</Link>)}
          </nav>

          <div className="salon-hero-actions">
            <div className="hero-language switcher" role="group" aria-label={cs ? "Jazyk" : "Language"}>
              <button type="button" aria-pressed={cs} onClick={() => setLang("cs")}>CS</button>
              <button type="button" aria-pressed={!cs} onClick={() => setLang("en")}>EN</button>
            </div>
            <Link to="/booking" className="btn hero-book">
              {cs ? "Rezervace termínu" : "Book appointment"}<span className="hero-book-arrow" aria-hidden="true"> →</span>
            </Link>
            <button
              className="hero-menu-toggle"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="hero-mobile-navigation"
              aria-label={menuOpen ? (cs ? "Zavřít menu" : "Close menu") : (cs ? "Otevřít menu" : "Open menu")}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="hero-mobile-navigation" className="hero-mobile-nav" aria-label={cs ? "Mobilní navigace" : "Mobile navigation"}>
            {links.map((link) => (
              <Link key={link.href} to={link.href} onClick={() => setMenuOpen(false)}>{link.text}</Link>
            ))}
            <Link to="/booking" className="btn btn-gold" onClick={() => setMenuOpen(false)}>
              {cs ? "Rezervovat termín" : "Book appointment"}
            </Link>
          </nav>
        )}
      </header>

      <div className="container salon-hero-copy">
        <h1 className="salon-hero-title">
          {cs ? <>Styl, který<br /><i>podtrhne Vás.</i></> : <>Style that<br /><i>brings you out.</i></>}
        </h1>
        <p className="salon-hero-subhead">
          {cs
            ? "Profesionální kadeřnictví a barber služby v moderním stylu."
            : "Professional hairdressing and barber services in a modern style."}
        </p>
        <div className="salon-hero-cta-row">
          <Link className="btn btn-gold salon-hero-cta" to="/booking">
            {cs ? "Rezervovat termín" : "Book appointment"}
          </Link>
          <button type="button" className="hero-video-btn" onClick={() => setVideoOpen(true)}>
            <span className="hero-video-icon" aria-hidden="true"><Play size={16} fill="currentColor" /></span>
            <span>{cs ? "Přehrát video" : "Play video"}</span>
          </button>
        </div>
      </div>

      {videoOpen && (
        <div className="hero-video-modal" role="dialog" aria-modal="true" aria-label={cs ? "Video studia" : "Studio video"} onClick={() => setVideoOpen(false)}>
          <div className="hero-video-modal-inner hero-video-modal-note" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="hero-video-close" autoFocus aria-label={cs ? "Zavřít" : "Close"} onClick={() => setVideoOpen(false)}>
              <X size={20} />
            </button>
            <p className="eyebrow">Studio Vlnka</p>
            <h2 className="hero-video-note-title">{cs ? "Videoprohlídka se připravuje" : "Video tour coming soon"}</h2>
            <p className="hero-video-note-text">
              {cs
                ? "Krátké video ateliéru pro vás právě chystáme. Zatím se můžete podívat do galerie nebo se rovnou objednat."
                : "We are preparing a short studio video. For now, you can explore the gallery or book your visit."}
            </p>
            <div className="hero-video-note-actions">
              <Link className="btn btn-gold" to="/gallery" onClick={() => setVideoOpen(false)}>{cs ? "Otevřít galerii" : "Open gallery"}</Link>
              <Link className="text-link" to="/booking" onClick={() => setVideoOpen(false)}>{cs ? "Rezervovat termín" : "Book appointment"}</Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
