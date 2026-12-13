import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CreditCard,
  Lock,
  Users,
} from "lucide-react";
import { api, ApiError, errorMessage } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { useCurrency, useSite } from "../lib/site";
import { usePageMeta } from "../lib/seo";
import { formatDateRange, formatMoney } from "../lib/format";
import { searchToParams } from "../lib/url";
import type { AvailabilityInfo, Quote, Room } from "../lib/types";
import BookingBar from "../components/BookingBar";

interface QuoteResponse {
  room: Room;
  stay: { checkIn: string; checkOut: string; nights: number };
  quote: Quote;
  availability: AvailabilityInfo;
}

interface GuestForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
  consent: boolean;
}

const EMPTY_FORM: GuestForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  notes: "",
  consent: false,
};

function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `ph-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function Booking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const { currency, rate } = useCurrency();
  const { settings } = useSite();
  usePageMeta(t("meta.booking"));

  const roomSlug = searchParams.get("room");
  const checkIn = searchParams.get("check_in");
  const checkOut = searchParams.get("check_out");
  const adults = Number(searchParams.get("adults") || 2);
  const children = Number(searchParams.get("children") || 0);
  const roomsCount = Number(searchParams.get("rooms") || 1);
  const complete = Boolean(roomSlug && checkIn && checkOut);

  const [data, setData] = useState<QuoteResponse | null>(null);
  const [loading, setLoading] = useState(complete);
  const [fatalError, setFatalError] = useState("");
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<GuestForm>(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef(newIdempotencyKey());

  const queryString = useMemo(() => {
    if (!complete) return "";
    return new URLSearchParams({
      room: roomSlug!,
      check_in: checkIn!,
      check_out: checkOut!,
      adults: String(adults),
      children: String(children),
      rooms: String(roomsCount),
    }).toString();
  }, [complete, roomSlug, checkIn, checkOut, adults, children, roomsCount]);

  useEffect(() => {
    if (!complete) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setFatalError("");
    api<QuoteResponse>(`/api/quote?${queryString}`)
      .then((result) => {
        if (alive) setData(result);
      })
      .catch((err) => {
        if (!alive) return;
        if (err instanceof ApiError && err.code === "NOT_AVAILABLE") {
          setFatalError(t("booking.notAvailableText"));
        } else {
          setFatalError(errorMessage(err, t("common.error")));
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [complete, queryString, t]);

  function update(field: keyof GuestForm, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateDetails(): boolean {
    const errors: Record<string, string> = {};
    if (!form.firstName.trim()) errors.firstName = t("booking.firstName");
    if (!form.lastName.trim()) errors.lastName = t("booking.lastName");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = t("booking.email");
    if (form.phone.trim().length < 5) errors.phone = t("booking.phone");
    if (!form.consent) errors.consent = t("booking.consentError");
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function submitReservation() {
    if (!data) return;
    setSubmitError("");
    setSubmitting(true);
    try {
      const result = await api<{
        duplicate: boolean;
        reservation: { code: string };
      }>("/api/reservations", {
        method: "POST",
        body: {
          idempotencyKey: idempotencyKey.current,
          roomSlug: data.room.slug,
          checkIn: data.stay.checkIn,
          checkOut: data.stay.checkOut,
          adults,
          children,
          rooms: roomsCount,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          notes: form.notes.trim(),
          consent: true,
        },
      });
      navigate(`/confirmation/${result.reservation.code}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.code === "NOT_AVAILABLE") {
        setFatalError(t("booking.notAvailableText"));
      } else if (err instanceof ApiError && err.issues?.length) {
        const mapped: Record<string, string> = {};
        for (const issue of err.issues) {
          const key = issue.path.split(".").pop() || "form";
          mapped[key] = issue.message;
        }
        setFieldErrors(mapped);
        setStep(2);
        setSubmitError(err.message);
      } else {
        setSubmitError(errorMessage(err, t("common.error")));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!complete) {
    return (
      <>
        <section className="page-hero">
          <div className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">{t("nav.home")}</Link>
              <span aria-hidden="true">/</span>
              <span>{t("booking.title")}</span>
            </nav>
            <span className="eyebrow">{t("booking.title")}</span>
            <h1 className="display mt-2">{lang === "cs" ? "Začněte termínem." : "Start with your dates."}</h1>
            <p className="lead">
              {lang === "cs"
                ? "Vyberte datum a počet hostů. Potom uvidíte pokoje, které jsou skutečně volné, i přesnou cenu."
                : "Choose your dates and party size. Then you will see the rooms that are actually free, with the exact price."}
            </p>
          </div>
        </section>
        <section className="container section-tight">
          <BookingBar id="booking-start" />
          <div className="flex gap-2 wrap mt-3">
            <Link to="/rooms" className="btn btn-ghost">
              {t("common.viewRooms")}
            </Link>
          </div>
        </section>
      </>
    );
  }

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 40, maxWidth: 320 }} />
        <div className="skeleton mt-3" style={{ height: 380 }} />
      </div>
    );
  }

  if (fatalError || !data) {
    return (
      <div className="container">
        <div className="state">
          <div className="state-icon">
            <CalendarDays size={24} />
          </div>
          <h1 className="display">{t("booking.notAvailableTitle")}</h1>
          <p>{fatalError || t("common.error")}</p>
          <div className="flex gap-2 wrap" style={{ justifyContent: "center" }}>
            <Link to={`/rooms?${queryString}`} className="btn btn-olive">
              {t("booking.backToRooms")}
            </Link>
            <Link to="/contact" className="btn btn-ghost">
              {t("confirmation.contact")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { room, quote, stay } = data;
  const roomName = lang === "cs" ? room.nameCs : room.nameEn;
  const changeDatesLink = `/rooms?${searchToParams({
    checkIn: stay.checkIn,
    checkOut: stay.checkOut,
    adults,
    children,
    rooms: roomsCount,
  }).toString()}`;

  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 24 }}>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{t("nav.home")}</Link>
            <span aria-hidden="true">/</span>
            <Link to={changeDatesLink}>{t("nav.rooms")}</Link>
            <span aria-hidden="true">/</span>
            <span>{t("booking.title")}</span>
          </nav>
          <span className="eyebrow">{t("booking.title")}</span>
          <h1 className="display mt-2">{lang === "cs" ? "Dokončete rezervaci." : "Complete your booking."}</h1>
        </div>
      </section>

      <div className="container">
        <div className="booking-layout">
          <div>
            <ol className="steps" aria-label={t("booking.title")}>
              <li className={`step${step === 1 ? " is-active" : step > 1 ? " is-done" : ""}`}>
                <span className="step-num">1</span> {t("booking.step1")}
              </li>
              <li className={`step${step === 2 ? " is-active" : step > 2 ? " is-done" : ""}`}>
                <span className="step-num">2</span> {t("booking.step2")}
              </li>
              <li className={`step${step === 3 ? " is-active" : ""}`}>
                <span className="step-num">3</span> {t("booking.step3")}
              </li>
            </ol>

            {step === 1 ? (
              <div className="booking-card">
                <h2 className="display" style={{ fontSize: "1.6rem" }}>
                  {t("booking.yourStay")}
                </h2>
                <div className="summary-rows mt-3">
                  <div className="summary-row">
                    <span>{t("booking.room")}</span>
                    <span>{roomName}</span>
                  </div>
                  <div className="summary-row">
                    <span>{t("confirmation.stay")}</span>
                    <span>{formatDateRange(stay.checkIn, stay.checkOut, lang)}</span>
                  </div>
                  <div className="summary-row">
                    <span>{t("booking.nightsCount")}</span>
                    <span>
                      {stay.nights} {stay.nights === 1 ? t("common.night") : t("common.nights")}
                    </span>
                  </div>
                  <div className="summary-row">
                    <span>{t("booking.guestsCount")}</span>
                    <span>
                      {adults} {t("common.adults").toLowerCase()}
                      {children > 0
                        ? `, ${children} ${t("common.children").toLowerCase()}`
                        : ""}
                    </span>
                  </div>
                  <div className="summary-row">
                    <span>{t("booking.roomsCount")}</span>
                    <span>{roomsCount}</span>
                  </div>
                </div>
                <div className="price-lines">
                  {quote.lines.map((line) => (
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
                    <span>{t("booking.total")}</span>
                    <strong>{formatMoney(quote.totalCents, currency, rate, lang)}</strong>
                  </div>
                </div>
                <div className="booking-nav">
                  <Link to={changeDatesLink} className="btn btn-ghost">
                    <ArrowLeft size={16} /> {t("booking.changeDates")}
                  </Link>
                  <button type="button" className="btn btn-olive" onClick={() => setStep(2)}>
                    {t("booking.continueDetails")} <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <form
                className="booking-card"
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  if (validateDetails()) setStep(3);
                }}
              >
                <h2 className="display" style={{ fontSize: "1.6rem" }}>
                  {t("booking.contactDetails")}
                </h2>
                <p className="text-small text-muted mt-1">{t("booking.requiredNote")}</p>

                <div className="form-grid mt-3">
                  <div className="field">
                    <label htmlFor="book-first">
                      {t("booking.firstName")} <span className="req">*</span>
                    </label>
                    <input
                      id="book-first"
                      autoComplete="given-name"
                      value={form.firstName}
                      onChange={(event) => update("firstName", event.target.value)}
                      aria-invalid={Boolean(fieldErrors.firstName)}
                      required
                    />
                    {fieldErrors.firstName ? (
                      <span className="field-error">{fieldErrors.firstName}</span>
                    ) : null}
                  </div>
                  <div className="field">
                    <label htmlFor="book-last">
                      {t("booking.lastName")} <span className="req">*</span>
                    </label>
                    <input
                      id="book-last"
                      autoComplete="family-name"
                      value={form.lastName}
                      onChange={(event) => update("lastName", event.target.value)}
                      aria-invalid={Boolean(fieldErrors.lastName)}
                      required
                    />
                    {fieldErrors.lastName ? (
                      <span className="field-error">{fieldErrors.lastName}</span>
                    ) : null}
                  </div>
                  <div className="field">
                    <label htmlFor="book-email">
                      {t("booking.email")} <span className="req">*</span>
                    </label>
                    <input
                      id="book-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => update("email", event.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      required
                    />
                    {fieldErrors.email ? (
                      <span className="field-error">{fieldErrors.email}</span>
                    ) : null}
                  </div>
                  <div className="field">
                    <label htmlFor="book-phone">
                      {t("booking.phone")} <span className="req">*</span>
                    </label>
                    <input
                      id="book-phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      required
                    />
                    {fieldErrors.phone ? (
                      <span className="field-error">{fieldErrors.phone}</span>
                    ) : null}
                  </div>
                  <div className="field field-full">
                    <label htmlFor="book-notes">
                      {t("booking.notes")} <span className="text-muted">({t("common.optional")})</span>
                    </label>
                    <textarea
                      id="book-notes"
                      value={form.notes}
                      maxLength={500}
                      placeholder={t("booking.notesPlaceholder")}
                      onChange={(event) => update("notes", event.target.value)}
                    />
                  </div>
                </div>

                <div className="form-message form-message-info mt-3" role="note">
                  <span><strong>TESTOVACÍ DEMO:</strong> {t("booking.demoNotice")}</span>
                </div>
                <label className="consent-row mt-3">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(event) => update("consent", event.target.checked)}
                  />
                  <span>
                    {t("booking.consent")} <Link to="/terms">{t("booking.terms")}</Link>.
                  </span>
                </label>
                {fieldErrors.consent ? (
                  <p className="field-error mt-1" role="alert">
                    {fieldErrors.consent}
                  </p>
                ) : null}

                <div className="booking-nav">
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>
                    <ArrowLeft size={16} /> {t("common.back")}
                  </button>
                  <button type="submit" className="btn btn-olive">
                    {t("booking.continueSummary")} <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            ) : null}

            {step === 3 ? (
              <div className="booking-card">
                <h2 className="display" style={{ fontSize: "1.6rem" }}>
                  {t("booking.step3")}
                </h2>
                <div className="summary-rows mt-3">
                  <div className="summary-row">
                    <span>{t("booking.guest")}</span>
                    <span>
                      {form.firstName} {form.lastName}
                    </span>
                  </div>
                  <div className="summary-row">
                    <span>{t("booking.email")}</span>
                    <span>{form.email}</span>
                  </div>
                  <div className="summary-row">
                    <span>{t("booking.phone")}</span>
                    <span>{form.phone}</span>
                  </div>
                  {form.notes ? (
                    <div className="summary-row">
                      <span>{t("booking.notes")}</span>
                      <span style={{ maxWidth: "28ch" }}>{form.notes}</span>
                    </div>
                  ) : null}
                </div>

                <div className="form-message form-message-info mt-2">
                  <CreditCard size={16} />
                  <span>{t("booking.summaryNote")}</span>
                </div>

                {submitError ? (
                  <div className="form-message form-message-error mt-2" role="alert">
                    {submitError}
                  </div>
                ) : null}

                <div className="booking-nav">
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>
                    <ArrowLeft size={16} /> {t("common.back")}
                  </button>
                  <button
                    type="button"
                    className="btn btn-terracotta"
                    onClick={submitReservation}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner" /> {t("booking.submitting")}
                      </>
                    ) : (
                      <>
                        <Lock size={16} /> {t("booking.submit")}
                      </>
                    )}
                  </button>
                </div>
                <p className="text-small text-muted mt-2">{t("booking.paymentNote")}</p>
              </div>
            ) : null}
          </div>

          <aside className="summary-card" aria-label={t("booking.yourStay")}>
            <div className="summary-room">
              <img src={room.image} alt={roomName} loading="lazy" />
              <div>
                <strong>{roomName}</strong>
                <span>
                  {room.sizeM2} m² ·{" "}
                  {room.bathroom === "private" ? t("common.private") : t("common.shared")}
                </span>
              </div>
            </div>
            <div className="summary-rows">
              <div className="summary-row">
                <span>{t("common.checkIn")}</span>
                <span>{formatDateRange(stay.checkIn, stay.checkOut, lang)}</span>
              </div>
              <div className="summary-row">
                <span>{t("booking.guestsCount")}</span>
                <span>
                  <Users size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                  {quote.guests}
                </span>
              </div>
              <div className="summary-row">
                <span>{t("booking.roomsCount")}</span>
                <span>{quote.rooms}</span>
              </div>
            </div>
            <div className="price-lines">
              {quote.lines.map((line) => (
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
                <span>{t("common.total")}</span>
                <strong>{formatMoney(quote.totalCents, currency, rate, lang)}</strong>
              </div>
            </div>
            <div className="demo-note">{t("booking.demoNotice")}</div>
            <p className="text-small text-muted mt-2" style={{ marginBottom: 0 }}>
              <Check size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
              {settings.contactEmail}
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}
