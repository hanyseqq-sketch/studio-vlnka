import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { useSite } from "../lib/site";
import { usePageMeta } from "../lib/seo";
import ContactForm from "../components/ContactForm";
import LocationMap from "../components/LocationMap";
import FaqSection from "../components/FaqSection";

export default function Contact() {
  const { t, lang } = useI18n();
  const { settings } = useSite();
  usePageMeta(
    t("meta.contact"),
    lang === "cs"
      ? "Napište Primavera Hostel. Ukázkový kontaktní formulář ukládá zprávy do administrace dema."
      : "Write to Primavera Hostel. The sample contact form stores messages in the demo admin."
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{t("nav.home")}</Link>
            <span aria-hidden="true">/</span>
            <span>{t("nav.contact")}</span>
          </nav>
          <span className="eyebrow">{t("home.contactEyebrow")}</span>
          <h1 className="display mt-2">{t("home.contactTitle")}</h1>
          <p className="lead">{t("home.contactText")}</p>
        </div>
      </section>

      <section className="container section-tight">
        <div className="contact-grid">
          <div>
            <div className="contact-facts">
              <div className="contact-fact">
                <MapPin size={18} />
                <div>
                  <strong>{lang === "cs" ? "Adresa" : "Address"}</strong>
                  <span>{settings.address}</span>
                </div>
              </div>
              <div className="contact-fact">
                <Mail size={18} />
                <div>
                  <strong>{t("contact.email")}</strong>
                  <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
                </div>
              </div>
              <div className="contact-fact">
                <Phone size={18} />
                <div>
                  <strong>{t("booking.phone")}</strong>
                  <a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}>
                    {settings.contactPhone}
                  </a>
                </div>
              </div>
              <div className="contact-fact">
                <Clock size={18} />
                <div>
                  <strong>{lang === "cs" ? "Příjezd / odjezd" : "Check-in / out"}</strong>
                  <span>
                    {settings.checkinFrom} / {settings.checkoutUntil}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-message form-message-info mt-3">
              {lang === "cs"
                ? "Toto je demo. Kontaktní údaje jsou smyšlené a formulář nikam neposílá e-mail."
                : "This is a demo. Contact details are fictional and the form sends no email."}
            </div>

            <div className="mt-4">
              <LocationMap />
              <p className="text-small text-muted mt-2">{t("home.locationNote")}</p>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>

      <section className="section section-cream-deep">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">{t("home.faqEyebrow")}</span>
              <h2 className="display mt-2">{t("home.faqTitle")}</h2>
            </div>
          </div>
          <FaqSection />
        </div>
      </section>
    </>
  );
}
