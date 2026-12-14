import { useState } from "react";
import { Send, Mail, Phone, MapPin, Clock, Info } from "lucide-react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";

export default function Contact() {
  const { lang, t } = useI18n();
  const en = lang === "en";
  usePageMeta(
    en ? "Studio Vlnka — Contact" : "Studio Vlnka – Kontakt"
  );

  const [formState, setFormState] = useState<{
    name: string;
    email: string;
    subject: string;
    message: string;
    submitting: boolean;
    success: boolean;
    error: string | null;
  }>({
    name: "",
    email: "",
    subject: "",
    message: "",
    submitting: false,
    success: false,
    error: null,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormState((prev) => ({ ...prev, submitting: true, error: null }));

    try {
      const response = await api.post("/messages", {
        name: formState.name,
        email: formState.email,
        subject: formState.subject,
        message: formState.message,
      });

      setFormState({
        name: "",
        email: "",
        subject: "",
        message: "",
        submitting: false,
        success: true,
        error: null,
      });
    } catch (err: any) {
      setFormState({
        ...formState,
        submitting: false,
        error: err?.response?.data?.message || t("contact.error"),
      });
    }
  };

  return (
    <section className="section section-ivory" id="contact">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">{en ? "Get in touch" : "Kontaktujte nás"}</p>
          <h2 className="display">{en ? "Contact" : "Kontakt"}</h2>
        </div>

        <div className="contact-grid">
          <div className="contact-card">
            <h3>{en ? "Send us a message" : "Pošlete nám zprávu"}</h3>

            {formState.submitting && (
              <p>{en ? "Sending…" : "Odesílám…"}</p>
            )}

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="field">
                <label>{en ? "Name" : "Jméno"} <span className="req">*</span></label>
                <input
                  type="text"
                  name="name"
                  placeholder={en ? "Your name" : "Vaše jméno"}
                  value={formState.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="field">
                <label>{en ? "Email" : "E-mail"} <span className="req">*</span></label>
                <input
                  type="email"
                  name="email"
                  placeholder={en ? "you@email.com" : "you@email.com"}
                  value={formState.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="field field-full">
                <label>{en ? "Subject" : "Předmět"}</label>
                <input
                  type="text"
                  name="subject"
                  placeholder={en ? "Message subject" : "Předmět zprávy"}
                  value={formState.subject}
                  onChange={handleChange}
                />
              </div>

              <div className="field field-full">
                <label>{en ? "Message" : "Zpráva"} <span className="req">*</span></label>
                <textarea
                  name="message"
                  placeholder={en ? "Write your message here..." : "Napište zde zprávu..."}
                  value={formState.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="consent-row">
                <input
                  type="checkbox"
                  name="consent"
                  id="consent"
                  required
                />
                <span>
                  {en ? "I agree to processing of personal data" : "Souhlasím se zpracováním osobních údajů"}
                </span>
              </div>

              <button type="submit" className="btn btn-gold">
                {en ? "Send message" : "Odeslat zprávu"}
              </button>
            </form>
          </div>

          <div className="contact-map">
            {/* Map would be integrated here */}
            <div
              style={{
                height: "300px",
                borderRadius: "var(--radius-lg)",
                background: "var(--brown-deep)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--muted-light)",
              }}
            >
              {en ? "Map location" : "Umístění na mapě"}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}