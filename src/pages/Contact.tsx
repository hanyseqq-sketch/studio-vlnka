import { Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "../components/ContactForm";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";
import { useSite } from "../lib/site";

export default function Contact() {
  const { lang } = useI18n();
  const en = lang === "en";
  const { settings } = useSite();
  usePageMeta(en ? "Contact — Studio Vlnka" : "Kontakt — Studio Vlnka");

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{en ? "Come say hello" : "Ozvěte se nám"}</p>
          <h1 className="display">{en ? <>Let's <i>talk.</i></> : <>Jsme na<br /><i>blízku.</i></>}</h1>
          <p className="lead">
            {en
              ? "Questions about a service or not sure what to book? Send us a note and we'll help you choose."
              : "Nevíte, kterou službu vybrat, nebo se chcete na něco zeptat? Napište nám, rádi poradíme."}
          </p>
        </div>
      </section>
      <section className="section section-charcoal">
        <div className="container contact-grid">
          <div className="contact-facts">
            <div className="contact-fact">
              <MapPin aria-hidden="true" />
              <div><strong>{en ? "Visit the studio" : "Adresa salonu"}</strong><span>{settings.address}</span></div>
            </div>
            <div className="contact-fact">
              <Phone aria-hidden="true" />
              <div><strong>{en ? "Call us" : "Zavolejte"}</strong><a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}>{settings.contactPhone}</a></div>
            </div>
            <div className="contact-fact">
              <Mail aria-hidden="true" />
              <div><strong>{en ? "Write to us" : "Napište nám"}</strong><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></div>
            </div>
            <div className="contact-fact">
              <div><strong>{en ? "Opening hours" : "Otevírací doba"}</strong><span>{en ? "Monday–Friday · 9:00–18:00" : "Pondělí–pátek · 9:00–18:00"}</span><span>{en ? "Saturday by appointment" : "Sobota po domluvě"}</span></div>
            </div>
            <p className="demo-note">
              {en
                ? "Sample salon details. Update the address, phone and email in Admin → Settings before launch."
                : "Ukázkové údaje salonu. Před spuštěním upravte adresu, telefon a e-mail v Administraci → Nastavení."}
            </p>
          </div>
          <div>
            <p className="eyebrow">{en ? "Send a message" : "Napište zprávu"}</p>
            <h2 className="display">{en ? "We'll get back to you." : "Ozveme se vám."}</h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
