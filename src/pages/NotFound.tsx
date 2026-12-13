import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";

export default function NotFound() {
  const { t } = useI18n();
  usePageMeta("404 — Primavera Hostel");

  return (
    <div className="container">
      <div className="state state-tall">
        <div className="state-icon">
          <Compass size={26} />
        </div>
        <span className="eyebrow">404</span>
        <h1 className="display">{t("notfound.title")}</h1>
        <p>{t("notfound.text")}</p>
        <div className="flex gap-2 wrap" style={{ justifyContent: "center" }}>
          <Link to="/" className="btn btn-olive">
            <ArrowLeft size={16} /> {t("notfound.home")}
          </Link>
          <Link to="/rooms" className="btn btn-ghost">
            {t("common.viewRooms")}
          </Link>
        </div>
      </div>
    </div>
  );
}
