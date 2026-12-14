import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useI18n } from "../lib/i18n";

export default function Header() {
  const { lang, setLang } = useI18n();
  const location = useLocation();
  const en = lang === "en";
  const [open, setOpen] = useState(false);
  const isHome = location.pathname === "/" || location.pathname === "/services";
  const links = [
    { href: "/#home", text: en ? "Home" : "Úvod" },
    { href: "/#services", text: en ? "Services" : "Služby" },
    { href: "/#pricing", text: en ? "Prices" : "Ceník" },
    { href: "/#about", text: en ? "About" : "O nás" },
    { href: "/gallery", text: en ? "Gallery" : "Galerie" },
    { href: "/contact", text: en ? "Contact" : "Kontakt" },
  ];

  return (
    <header className={`site-header salon-header${isHome ? " is-home" : ""}`}>
      <div className="container header-inner">
        <Link to="/" className="brand salon-brand" aria-label="Studio Vlnka — kadeřnictví v Brně">
          <span className="brand-mark" aria-hidden="true">SV</span>
          <span className="brand-word">
            <span className="brand-name">STUDIO VLNKA</span>
            <span className="brand-sub">{en ? "HAIR · BRNO" : "KADERNICTVÍ · BRNO"}</span>
          </span>
        </Link>

        <nav className="nav-main" aria-label={en ? "Main navigation" : "Hlavní navigace"}>
          {links.map((link) => <Link key={link.href} to={link.href}>{link.text}</Link>)}
        </nav>

        <div className="header-actions">
          <div className="switcher" role="group" aria-label={en ? "Language" : "Jazyk"}>
            <button type="button" aria-pressed={!en} onClick={() => setLang("cs")}>CS</button>
            <button type="button" aria-pressed={en} onClick={() => setLang("en")}>EN</button>
          </div>
          <Link to="/booking" className="btn btn-gold btn-sm desk-only">{en ? "Reserve your visit" : "Rezervace termínu"}<span aria-hidden="true"> ↗</span></Link>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="mobile-site-navigation"
            aria-label={open ? (en ? "Close menu" : "Zavřít menu") : (en ? "Open menu" : "Otevřít menu")}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-site-navigation" className="mobile-nav is-open" aria-label={en ? "Mobile navigation" : "Mobilní navigace"}>
          <div className="container mobile-nav-inner">
            {links.map((link) => <Link key={link.href} to={link.href} onClick={() => setOpen(false)}>{link.text}</Link>)}
            <Link to="/booking" className="btn btn-gold" onClick={() => setOpen(false)}>{en ? "Book now" : "Objednat se"}</Link>
            <div className="mobile-language" role="group" aria-label={en ? "Language" : "Jazyk"}>
              <button type="button" aria-pressed={!en} onClick={() => setLang("cs")}>Čeština</button>
              <button type="button" aria-pressed={en} onClick={() => setLang("en")}>English</button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
