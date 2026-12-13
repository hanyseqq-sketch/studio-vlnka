import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Search,
  XCircle,
} from "lucide-react";
import { api, ApiError, errorMessage } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { useCurrency } from "../lib/site";
import { usePageMeta } from "../lib/seo";
import { formatDateTime, formatDateRange, formatMoney } from "../lib/format";
import type { Reservation } from "../lib/types";

const STATUS_ICON = {
  pending: Clock3,
  confirmed: CheckCircle2,
  cancelled: XCircle,
} as const;

export default function Confirmation() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { t, lang, pick } = useI18n();
  const { currency, rate } = useCurrency();
  usePageMeta(t("meta.confirmation"));

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(Boolean(code));
  const [error, setError] = useState("");
  const [lookup, setLookup] = useState("");

  useEffect(() => {
    if (!code) return;
    let alive = true;
    setLoading(true);
    setError("");
    api<{ reservation: Reservation }>(`/api/reservations/${encodeURIComponent(code)}`)
      .then((data) => {
        if (alive) setReservation(data.reservation);
      })
      .catch((err) => {
        if (!alive) return;
        setError(
          err instanceof ApiError && err.status === 404
            ? t("confirmation.notFound")
            : errorMessage(err, t("common.error"))
        );
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [code, t]);

  if (!code) {
    return (
      <>
        <section className="page-hero">
          <div className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">{t("nav.home")}</Link>
              <span aria-hidden="true">/</span>
              <span>{t("confirmation.lookupTitle")}</span>
            </nav>
            <span className="eyebrow">{t("confirmation.title")}</span>
            <h1 className="display mt-2">{t("confirmation.lookupTitle")}</h1>
            <p className="lead">{t("confirmation.lookupText")}</p>
          </div>
        </section>
        <section className="container section-tight">
          <form
            className="booking-card narrow-card"
            onSubmit={(event) => {
              event.preventDefault();
              const trimmed = lookup.trim().toUpperCase();
              if (trimmed) navigate(`/confirmation/${encodeURIComponent(trimmed)}`);
            }}
          >
            <div className="field">
              <label htmlFor="lookup-code">{t("confirmation.code")}</label>
              <input
                id="lookup-code"
                value={lookup}
                onChange={(event) => setLookup(event.target.value)}
                placeholder="PH-XXXXXX"
                autoComplete="off"
                required
              />
            </div>
            <button type="submit" className="btn btn-olive mt-2">
              <Search size={16} /> {t("confirmation.lookup")}
            </button>
          </form>
          <p className="text-small text-muted mt-2">
            {lang === "cs"
              ? "Rezervaci můžete kdykoli znovu otevřít podle kódu, který jste dostali po odeslání."
              : "You can reopen a booking anytime with the code you received after sending it."}
          </p>
        </section>
      </>
    );
  }

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 44, maxWidth: 320 }} />
        <div className="skeleton mt-3" style={{ height: 300 }} />
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="container">
        <div className="state">
          <div className="state-icon">
            <XCircle size={24} />
          </div>
          <h1 className="display">{t("confirmation.notFound")}</h1>
          <p>{error}</p>
          <div className="flex gap-2 wrap" style={{ justifyContent: "center" }}>
            <Link to="/confirmation" className="btn btn-olive">
              <Search size={16} /> {t("confirmation.lookupTitle")}
            </Link>
            <Link to="/" className="btn btn-ghost">
              {t("confirmation.backHome")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const StatusIcon = STATUS_ICON[reservation.status];
  const statusTitle =
    reservation.status === "confirmed"
      ? t("confirmation.confirmedTitle")
      : reservation.status === "cancelled"
        ? t("confirmation.cancelledTitle")
        : t("confirmation.pendingTitle");
  const statusText =
    reservation.status === "confirmed"
      ? t("confirmation.confirmedText")
      : reservation.status === "cancelled"
        ? t("confirmation.cancelledText")
        : t("confirmation.pendingText");

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{t("nav.home")}</Link>
            <span aria-hidden="true">/</span>
            <span>{t("confirmation.title")}</span>
          </nav>
          <span className="eyebrow">{t("confirmation.title")}</span>
          <h1 className="display mt-2">
            {lang === "cs" ? "Rezervace přijata." : "Booking received."}
          </h1>
        </div>
      </section>

      <section className="container section-tight">
        <div className="confirmation-grid">
          <div className="booking-card">
            <div
              className={`status-banner status-${reservation.status}`}
              role="status"
            >
              <StatusIcon size={22} />
              <div>
                <strong>{statusTitle}</strong>
                <span>{statusText}</span>
              </div>
            </div>

            <div className="summary-rows mt-3">
              <div className="summary-row">
                <span>{t("confirmation.code")}</span>
                <strong className="mono">{reservation.code}</strong>
              </div>
              <div className="summary-row">
                <span>{t("confirmation.room")}</span>
                <span>{pick(reservation.roomNameCs ?? "", reservation.roomNameEn ?? "")}</span>
              </div>
              <div className="summary-row">
                <span>{t("confirmation.stay")}</span>
                <span>{formatDateRange(reservation.checkIn, reservation.checkOut, lang)}</span>
              </div>
              <div className="summary-row">
                <span>{t("booking.guestsCount")}</span>
                <span>
                  {reservation.adults} {t("common.adults").toLowerCase()}
                  {reservation.children > 0
                    ? `, ${reservation.children} ${t("common.children").toLowerCase()}`
                    : ""}
                </span>
              </div>
              <div className="summary-row">
                <span>{t("booking.roomsCount")}</span>
                <span>{reservation.roomsCount}</span>
              </div>
              <div className="summary-row">
                <span>{t("confirmation.guest")}</span>
                <span>
                  {reservation.firstName} {reservation.lastName}
                </span>
              </div>
              <div className="summary-row">
                <span>{lang === "cs" ? "Vytvořeno" : "Created"}</span>
                <span>{formatDateTime(reservation.createdAt, lang)}</span>
              </div>
            </div>

            <div className="price-lines">
              {reservation.breakdown.lines.map((line) => (
                <div
                  key={line.key}
                  className={`price-line${line.amountCents < 0 ? " price-line-discount" : ""}`}
                >
                  <span>
                    {line.key === "accommodation"
                      ? t("booking.accommodation")
                      : line.key === "cleaning"
                        ? t("booking.cleaning")
                        : line.key === "city_tax"
                          ? t("booking.cityTax")
                          : t("booking.discount")}
                  </span>
                  <span>
                    {line.amountCents < 0 ? "− " : ""}
                    {formatMoney(Math.abs(line.amountCents), currency, rate, lang)}
                  </span>
                </div>
              ))}
              <div className="price-total">
                <span>{t("confirmation.total")}</span>
                <strong>{formatMoney(reservation.totalCents, currency, rate, lang)}</strong>
              </div>
            </div>

            <div className="form-message form-message-info mt-3" role="status">
              <CreditCard size={16} />
              <span><strong>TESTOVACÍ DEMO:</strong> {t("confirmation.demoBanner")}</span>
            </div>

            <div className="booking-nav">
              <Link to="/" className="btn btn-ghost">
                <ArrowLeft size={16} /> {t("confirmation.backHome")}
              </Link>
              <Link to="/contact" className="btn btn-olive">
                {t("confirmation.contact")} <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <aside className="booking-panel">
            <h3 className="display" style={{ fontSize: "1.25rem" }}>
              {t("confirmation.whatNext")}
            </h3>
            <p className="text-small text-muted mt-2">{t("confirmation.whatNextText")}</p>
            <div className="demo-note mt-3">{t("booking.demoNotice")}</div>
          </aside>
        </div>
      </section>
    </>
  );
}
