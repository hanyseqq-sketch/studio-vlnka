import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { useSite } from "../lib/site";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  const { t } = useI18n();
  const { settings } = useSite();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <span className="brand-name">Primavera Hostel</span>
              <span className="brand-sub">Barcelona · Eixample</span>
            </Link>
            <p className="footer-tagline">{t("footer.tagline")}</p>
            <div className="contact-facts mt-3" style={{ color: "rgba(248,243,233,.72)" }}>
              <div className="contact-fact">
                <MapPin size={16} />
                <span style={{ color: "rgba(248,243,233,.72)", fontSize: ".84rem" }}>
                  {settings.address}
                </span>
              </div>
              <div className="contact-fact">
                <Mail size={16} />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  style={{ color: "rgba(248,243,233,.72)", fontSize: ".84rem" }}
                >
                  {settings.contactEmail}
                </a>
              </div>
              <div className="contact-fact">
                <Phone size={16} />
                <a
                  href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}
                  style={{ color: "rgba(248,243,233,.72)", fontSize: ".84rem" }}
                >
                  {settings.contactPhone}
                </a>
              </div>
            </div>
          </div>

          <div className="footer-col">
            <h4>{t("footer.explore")}</h4>
            <ul>
              <li>
                <Link to="/rooms">{t("nav.rooms")}</Link>
              </li>
              <li>
                <Link to="/gallery">{t("nav.gallery")}</Link>
              </li>
              <li>
                <Link to="/#story">{t("nav.story")}</Link>
              </li>
              <li>
                <Link to="/#reviews">{t("nav.reviews")}</Link>
              </li>
              <li>
                <Link to="/#booking">{t("nav.book")}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{t("footer.practical")}</h4>
            <ul>
              <li>
                <Link to="/contact">{t("nav.contact")}</Link>
              </li>
              <li>
                <Link to="/confirmation">{t("confirmation.lookupTitle")}</Link>
              </li>
              <li>
                <Link to="/#faq">{t("home.faqTitle")}</Link>
              </li>
              <li>
                <Link to="/#location">{t("nav.location")}</Link>
              </li>
              <li>
                <Link to="/admin">{t("nav.admin")}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{t("footer.legal")}</h4>
            <ul>
              <li>
                <Link to="/terms">{t("legal.termsTitle")}</Link>
              </li>
              <li>
                <Link to="/privacy">{t("legal.privacyTitle")}</Link>
              </li>
              <li>
                <Link to="/cookies">{t("legal.cookiesTitle")}</Link>
              </li>
              <li>
                <Link to="/credits">{t("legal.creditsTitle")}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-newsletter">
          <div>
            <h4>{t("home.newsletterTitle")}</h4>
            <p>{t("home.newsletterText")}</p>
          </div>
          <NewsletterForm compact />
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Primavera Hostel. {t("footer.rights")}
          </span>
          <span className="footer-credits">{t("footer.credits")}</span>
        </div>

        <div className="footer-demo">{t("footer.demo")}</div>
      </div>
    </footer>
  );
}
