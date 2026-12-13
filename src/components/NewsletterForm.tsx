import { useState } from "react";
import { api, errorMessage } from "../lib/api";
import { useI18n } from "../lib/i18n";

export default function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim()) {
      setState("error");
      setMessage(t("newsletter.error"));
      return;
    }
    if (!consent) {
      setState("error");
      setMessage(t("newsletter.consent"));
      return;
    }
    setState("sending");
    setMessage("");
    try {
      await api("/api/newsletter", {
        method: "POST",
        body: { email: email.trim(), consent: true },
      });
      setState("done");
      setMessage(t("newsletter.success"));
      setEmail("");
      setConsent(false);
    } catch (err) {
      setState("error");
      setMessage(errorMessage(err, t("newsletter.error")));
    }
  }

  if (state === "done") {
    return (
      <div className="form-message form-message-success" role="status">
        {message}
      </div>
    );
  }

  return (
    <form className="newsletter" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label className="visually-hidden" htmlFor={compact ? "newsletter-footer" : "newsletter-main"}>
          {t("contact.email")}
        </label>
        <input
          id={compact ? "newsletter-footer" : "newsletter-main"}
          type="email"
          autoComplete="email"
          placeholder={t("newsletter.placeholder")}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <button
        type="submit"
        className={`btn ${compact ? "btn-light" : "btn-olive"} btn-sm`}
        disabled={state === "sending"}
        style={{ minHeight: 44 }}
      >
        {state === "sending" ? "…" : t("newsletter.button")}
      </button>
      <label className="consent-row newsletter-consent">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
        />
        <span>{t("newsletter.consent")}</span>
      </label>
      {state === "error" && message ? (
        <p className="field-error" role="alert" style={{ flexBasis: "100%" }}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
