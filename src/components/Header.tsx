import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { useCurrency, useSite } from "../lib/site";
import { useBodyLock } from "../lib/hooks";

const NAV = [
  { to: "/rooms", key: "nav.rooms" as const },
  { to: "/gallery", key: "nav.gallery" as const },
  { to: "/#story", key: "nav.story" as const },
  { to: "/#location", key: "nav.location" as const },
  { to: "/#reviews", key: "nav.reviews" as const },
  { to: "/contact", key: "nav.contact" as const },
];

export default function Header() {
  const { t, lang, setLang } = useI18n();
  const { currency, setCurrency } = useCurrency();
  const { settings } = useSite();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useBodyLock(open);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  const isActive = (to: string) => {
    if (to.startsWith("/#")) return false;
    return location.pathname === to || location.pathname.startsWith(to + "/");
  };

  return (
    <header
      className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
    >
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="Primavera Hostel — domů">
          <span className="brand-name">Primavera Hostel</span>
          <span className="brand-sub">Barcelona · Eixample</span>
        </Link>

        <nav className="nav-main" aria-label={lang === "cs" ? "Hlavní navigace" : "Main navigation"}>
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={isActive(item.to) ? "is-active" : undefined}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <div className="switcher desk-only" aria-label={t("common.language")}>
            <button
              type="button"
              aria-pressed={lang === "cs"}
              onClick={() => setLang("cs")}
            >
              CS
            </button>
            <button
              type="button"
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
            >
              EN
            </button>
          </div>
          <div className="switcher desk-only" aria-label={t("common.currency")}>
            <button
              type="button"
              aria-pressed={currency === "EUR"}
              onClick={() => setCurrency("EUR")}
            >
              €
            </button>
            <button
              type="button"
              aria-pressed={currency === "CZK"}
              onClick={() => setCurrency("CZK")}
            >
              Kč
            </button>
          </div>
          <Link to="/#booking" className="btn btn-olive btn-sm desk-only">
            {t("nav.book")}
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t("nav.close") : t("nav.menu")}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div id="mobile-nav" className={`mobile-nav${open ? " is-open" : ""}`}>
        <div className="mobile-nav-inner">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setOpen(false)}>
              {t(item.key)}
            </Link>
          ))}
          <Link to="/#booking" onClick={() => setOpen(false)}>
            {t("nav.book")}
          </Link>
          <div className="mobile-nav-actions">
            <div className="switcher" aria-label={t("common.language")}>
              <button type="button" aria-pressed={lang === "cs"} onClick={() => setLang("cs")}>
                Čeština
              </button>
              <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
                English
              </button>
            </div>
            <div className="switcher" aria-label={t("common.currency")}>
              <button
                type="button"
                aria-pressed={currency === "EUR"}
                onClick={() => setCurrency("EUR")}
              >
                EUR
              </button>
              <button
                type="button"
                aria-pressed={currency === "CZK"}
                onClick={() => setCurrency("CZK")}
              >
                CZK
              </button>
            </div>
          </div>
          <p className="text-small text-muted mt-2" style={{ margin: 0 }}>
            {settings.contactEmail}
          </p>
        </div>
      </div>
    </header>
  );
}
