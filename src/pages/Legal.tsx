import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";

export default function Legal({ page }: { page: "privacy" | "terms" | "cookies" | "credits" }) {
  const { lang } = useI18n();
  const en = lang === "en";
  usePageMeta(
    en
      ? `Studio Vlnka — ${page === "privacy" ? "Privacy policy" : page}`
      : `Studio Vlnka – ${page === "privacy" ? "Ochrana osobních údajů" : page}`
  );

  return (
    <section className="page-hero">
      <div className="container">
        <div className="page-hero-content">
          <nav className="breadcrumb">
            <a href="/">{en ? "Home" : "Domů"}</a>
            <span>{en ? page : page}</span>
          </nav>

          <div>
            <h1 className="display">{en ? t(`legal.${page}Title`) : t(`legal.${page}Title`)}</h1>
            <p className="lead">{en ? t(`legal.${page}Text`) : t(`legal.${page}Text`)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}