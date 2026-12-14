import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";
import { Link } from "react-router-dom";

export default function NotFound() {
  const { lang } = useI18n();
  const en = lang === "en";
  usePageMeta(
    en ? "Studio Vlnka — Page not found" : "Studio Vlnka – Stránka nenalezena"
  );

  return (
    <section className="page-hero section-charcoal">
      <div className="container">
        <div className="page-hero-content">
          <h1 className="display">{en ? "Nothing here." : "Tady nic není."}</h1>
          <p>{en ? "The page may have moved, or the link is broken." : "Stránka možná změnila adresu, nebo je odkaz neplatný."}</p>
          <Link to="/" className="btn btn-gold">{en ? "Back home" : "Zpět na úvod"}</Link>
        </div>
      </div>
    </section>
  );
}