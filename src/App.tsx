import { Routes, Route, Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Booking from "./pages/Booking";
import Gallery from "./pages/Gallery";
import Contact from "./pages/Contact";
import Legal from "./pages/Legal";
import NotFound from "./pages/NotFound";
import { I18nProvider, useI18n } from "./lib/i18n";
import { useCinematic } from "./lib/cinematic";
import Grain from "./components/cinematic/Grain";

function Shell() {
  const { lang, toggleLang } = useI18n();
  const en = lang === "en";
  const rootRef = useCinematic();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: "/services", label: en ? "Services" : "Služby" },
    { to: "/gallery", label: en ? "Gallery" : "Galerie" },
    { to: "/contact", label: en ? "Contact" : "Kontakt" },
  ];

  return (
    <div ref={rootRef} className="app-shell">
      <a className="skip-link" href="#main">
        {en ? "Skip to content" : "Přeskočit na obsah"}
      </a>

      <header className="site-header cinematic-header">
        <div className="container header-inner">
          <Link to="/" className="brand salon-brand" aria-label="Studio Vlnka">
            <span className="brand-mark">v.</span>
            <span className="brand-word">
              <span className="brand-name">studio vlnka</span>
              <span className="brand-sub">{en ? "HAIR · BRNO" : "VLASY · BRNO"}</span>
            </span>
          </Link>
          <nav className="nav-main" aria-label={en ? "Main navigation" : "Hlavní navigace"}>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="lang-toggle"
              onClick={toggleLang}
              aria-label={en ? "Přepnout do češtiny" : "Switch to English"}
            >
              {en ? "CS" : "EN"}
            </button>
            <Link to="/booking" className="btn btn-gold btn-sm">
              {en ? "Book now" : "Objednat se"}
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? (en ? "Close menu" : "Zavřít menu") : en ? "Open menu" : "Otevřít menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="mobile-nav" role="dialog" aria-modal="true">
            <div className="mobile-nav-inner">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} onClick={() => setMenuOpen(false)}>
                  {l.label}
                </NavLink>
              ))}
              <NavLink to="/booking" onClick={() => setMenuOpen(false)}>
                {en ? "Book" : "Rezervace"}
              </NavLink>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Legal />} />
          <Route path="/terms" element={<Legal />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site-footer cinematic-footer">
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <Link to="/" className="brand salon-brand">
                <span className="brand-mark">v.</span>
                <span className="brand-word">
                  <span className="brand-name">studio vlnka</span>
                  <span className="brand-sub">{en ? "HAIR · BRNO" : "VLASY · BRNO"}</span>
                </span>
              </Link>
              <p className="footer-tagline">
                {en
                  ? "Hair, care and time for you. A quiet studio in the heart of Brno."
                  : "Vlasy, péče a čas pro vás. Klidné studio v srdci Brna."}
              </p>
            </div>
            <div className="footer-col">
              <h4>{en ? "Visit" : "Navštivte"}</h4>
              <ul>
                <li>Veveří 42, 602 00 Brno</li>
                <li>
                  <a href="tel:+420777123456">+420 777 123 456</a>
                </li>
                <li>
                  <a href="mailto:info@studio-vlnka.cz">info@studio-vlnka.cz</a>
                </li>
                <li>{en ? "Mon–Fri 9–18 · Sat by appointment" : "Po–Pá 9–18 · So po domluvě"}</li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>{en ? "Explore" : "Prozkoumat"}</h4>
              <ul>
                <li>
                  <Link to="/services">{en ? "Services" : "Služby"}</Link>
                </li>
                <li>
                  <Link to="/booking">{en ? "Book an appointment" : "Objednat se"}</Link>
                </li>
                <li>
                  <Link to="/gallery">{en ? "Gallery" : "Galerie"}</Link>
                </li>
                <li>
                  <Link to="/contact">{en ? "Contact" : "Kontakt"}</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Studio Vlnka</span>
            <span>
              <Link to="/privacy">{en ? "Privacy" : "Soukromí"}</Link> ·{" "}
              <Link to="/terms">{en ? "Terms" : "Podmínky"}</Link>
            </span>
            <span className="footer-credit">
              {en ? "Made with care in Brno" : "S péčí vytvořeno v Brně"} <b>✳</b>
            </span>
          </div>
        </div>
      </footer>

      <Grain />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  );
}
