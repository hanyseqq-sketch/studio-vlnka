import { useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessage } from "../lib/api";
import { useI18n } from "../lib/i18n";

export default function ContactForm() {
  const { t } = useI18n();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || form.message.trim().length < 10) {
      setState("error");
      setError(
        document.documentElement.lang === "en"
          ? "Fill in your name, email, subject and a message of at least 10 characters."
          : "Vyplňte jméno, e-mail, předmět a zprávu o alespoň 10 znacích."
      );
      return;
    }
    if (!consent) {
      setState("error");
      setError(t("contact.consent"));
      return;
    }
    setState("sending");
    try {
      await api("/api/messages", {
        method: "POST",
        body: { ...form, consent: true, website: "" },
      });
      setState("done");
      setForm({ name: "", email: "", subject: "", message: "" });
      setConsent(false);
    } catch (err) {
      setState("error");
      setError(errorMessage(err, t("contact.error")));
    }
  }

  if (state === "done") {
    return (
      <div className="contact-card">
        <div className="state" style={{ padding: "24px 0" }}>
          <h3>{t("contact.success")}</h3>
          <p style={{ marginBottom: 0 }}>
            {document.documentElement.lang === "en"
              ? "The demo stores your message in the admin inbox. No email is sent."
              : "Demo ukládá zprávu do administrace. Žádný e-mail se neodesílá."}
          </p>
          <button type="button" className="btn btn-ghost mt-3" onClick={() => setState("idle")}>
            {document.documentElement.lang === "en" ? "Send another" : "Poslat další"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="contact-card" onSubmit={onSubmit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="contact-name">
            {t("contact.name")} <span className="req">*</span>
          </label>
          <input
            id="contact-name"
            autoComplete="name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="contact-email">
            {t("contact.email")} <span className="req">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            required
          />
        </div>
        <div className="field field-full">
          <label htmlFor="contact-subject">
            {t("contact.subject")} <span className="req">*</span>
          </label>
          <input
            id="contact-subject"
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
            required
          />
        </div>
        <div className="field field-full">
          <label htmlFor="contact-message">
            {t("contact.message")} <span className="req">*</span>
          </label>
          <textarea
            id="contact-message"
            value={form.message}
            onChange={(event) => update("message", event.target.value)}
            minLength={10}
            maxLength={2000}
            required
          />
          <span className="field-hint">{form.message.length} / 2000</span>
        </div>
      </div>
      <label className="consent-row mt-2">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
        />
        <span>
          {t("contact.consent")} <Link to="/privacy">{t("contact.privacy")}</Link>.
        </span>
      </label>
      {state === "error" && error ? (
        <p className="form-message form-message-error mt-2" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-olive mt-3" disabled={state === "sending"}>
        {state === "sending" ? t("contact.sending") : t("contact.send")}
      </button>
    </form>
  );
}
