import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  CalendarDays,
  Check,
  Ruler,
  Users,
} from "lucide-react";
import { api, ApiError, errorMessage } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { useCurrency } from "../lib/site";
import { usePageMeta } from "../lib/seo";
import { addDaysISO, formatDateRange, formatMoney, nightsBetween, todayISO } from "../lib/format";
import { hasDateQuery, parseSearch } from "../lib/url";
import { amenityInfo } from "../lib/amenities";
import { HOUSE_IMAGES } from "../lib/images";
import type { AvailabilityInfo, Quote, Room, RoomWithAvailability } from "../lib/types";
import Lightbox from "../components/Lightbox";
import RoomCard from "../components/RoomCard";

export default function RoomDetail() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, lang, pick } = useI18n();
  const { currency, rate } = useCurrency();

  const hasDates = hasDateQuery(searchParams);
  const search = hasDates ? parseSearch(searchParams) : null;

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [availability, setAvailability] = useState<AvailabilityInfo | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [related, setRelated] = useState<Room[]>([]);

  const today = todayISO();
  const [checkIn, setCheckIn] = useState(search?.checkIn ?? addDaysISO(today, 7));
  const [checkOut, setCheckOut] = useState(search?.checkOut ?? addDaysISO(today, 9));
  const [adults, setAdults] = useState(search?.adults ?? 2);
  const [children, setChildren] = useState(search?.children ?? 0);

  usePageMeta(
    room
      ? `${pick(room.nameCs, room.nameEn)} — Primavera Hostel`
      : lang === "cs"
        ? "Pokoj — Primavera Hostel"
        : "Room — Primavera Hostel"
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    api<{ room: Room }>(`/api/rooms/${slug}`)
      .then((data) => {
        if (alive) setRoom(data.room);
      })
      .catch((err) => {
        if (alive) setError(errorMessage(err, t("common.error")));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug, t]);

  useEffect(() => {
    let alive = true;
    api<{ rooms: RoomWithAvailability[] }>("/api/rooms")
      .then((data) => {
        if (alive) setRelated(data.rooms.filter((item) => item.slug !== slug).slice(0, 3));
      })
      .catch(() => {
        /* related rooms are optional */
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!room || !hasDates || !search) {
      setQuote(null);
      setAvailability(null);
      setQuoteError("");
      return;
    }
    let alive = true;
    setQuoteLoading(true);
    setQuoteError("");
    const params = new URLSearchParams({
      room: room.slug,
      check_in: search.checkIn,
      check_out: search.checkOut,
      adults: String(search.adults),
      children: String(search.children),
      rooms: String(search.rooms),
    });
    api<{ quote: Quote; availability: AvailabilityInfo }>(`/api/quote?${params.toString()}`)
      .then((data) => {
        if (!alive) return;
        setQuote(data.quote);
        setAvailability(data.availability);
      })
      .catch((err) => {
        if (!alive) return;
        setQuote(null);
        setAvailability(null);
        setQuoteError(
          err instanceof ApiError && err.code === "NOT_AVAILABLE"
            ? t("room.booked")
            : errorMessage(err, t("common.error"))
        );
      })
      .finally(() => {
        if (alive) setQuoteLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [room, hasDates, search, t]);

  const gallery = useMemo(() => {
    if (!room) return [];
    return [
      {
        src: room.image,
        caption: pick(room.nameCs, room.nameEn),
        alt: pick(room.nameCs, room.nameEn),
      },
      ...HOUSE_IMAGES.slice(0, 4).map((image) => ({
        src: image.src,
        caption: pick(image.cs, image.en),
        alt: pick(image.altCs, image.altEn),
      })),
    ];
  }, [room, pick]);

  function bookNow() {
    if (!room) return;
    const params = new URLSearchParams({
      room: room.slug,
      check_in: checkIn,
      check_out: checkOut,
      adults: String(adults),
      children: String(children),
      rooms: "1",
    });
    navigate(`/booking?${params.toString()}`);
  }

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 44, maxWidth: 380 }} />
        <div className="skeleton mt-3" style={{ height: 420 }} />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="container">
        <div className="state">
          <h1 className="display">{lang === "cs" ? "Pokoj nenalezen" : "Room not found"}</h1>
          <p>{error || (lang === "cs" ? "Tento pokoj neexistuje." : "This room does not exist.")}</p>
          <Link to="/rooms" className="btn btn-olive">
            <ArrowLeft size={16} /> {t("room.back")}
          </Link>
        </div>
      </div>
    );
  }

  const nights = nightsBetween(checkIn, checkOut);
  const maxGuests = room.capacityAdults + room.capacityChildren;

  return (
    <>
      <section className="container" style={{ paddingTop: "clamp(24px,4vw,40px)" }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">{t("nav.home")}</Link>
          <span aria-hidden="true">/</span>
          <Link to="/rooms">{t("nav.rooms")}</Link>
          <span aria-hidden="true">/</span>
          <span>{pick(room.nameCs, room.nameEn)}</span>
        </nav>

        <div className="room-detail-head">
          <div>
            <div className="room-detail-gallery">
              {gallery.slice(0, 5).map((image, index) => (
                <button
                  key={image.src + index}
                  type="button"
                  className="gallery-item"
                  onClick={() => setLightbox(index)}
                  aria-label={`${image.caption} — otevřít fotografii`}
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                  />
                </button>
              ))}
            </div>
            <p className="text-small text-muted mt-1">{t("home.galleryNote")}</p>
          </div>

          <div>
            <span className="eyebrow">
              {room.bathroom === "private" ? t("common.private") : t("common.shared")} ·{" "}
              {room.sizeM2} m²
            </span>
            <h1 className="display mt-2" style={{ fontSize: "clamp(2.1rem,4vw,3.2rem)" }}>
              {pick(room.nameCs, room.nameEn)}
            </h1>
            <p className="lead mt-2">{pick(room.descCs, room.descEn)}</p>

            <dl className="room-spec-list mt-3">
              <div className="room-spec">
                <dt>{t("room.maxGuests")}</dt>
                <dd>
                  <Users size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                  {maxGuests} {t("common.guests")}
                </dd>
              </div>
              <div className="room-spec">
                <dt>{t("room.roomSize")}</dt>
                <dd>
                  <Ruler size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                  {room.sizeM2} m²
                </dd>
              </div>
              <div className="room-spec">
                <dt>{t("room.bedType")}</dt>
                <dd>
                  <BedDouble size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                  {pick(room.bedCs, room.bedEn)}
                </dd>
              </div>
              <div className="room-spec">
                <dt>{t("room.bathroomType")}</dt>
                <dd>
                  <Bath size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                  {room.bathroom === "private" ? t("common.private") : t("common.shared")}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="container section-tight">
        <div className="booking-layout" style={{ paddingBottom: 0 }}>
          <div>
            <h2 className="display" style={{ fontSize: "1.75rem" }}>
              {t("room.about")}
            </h2>
            <p className="lead mt-2">{pick(room.descCs, room.descEn)}</p>

            <h3 className="display mt-4" style={{ fontSize: "1.3rem" }}>
              {t("room.amenities")}
            </h3>
            <div className="amenity-list mt-2">
              {room.amenities.map((id) => {
                const info = amenityInfo(id);
                return (
                  <span className="amenity-tag" key={id}>
                    <info.Icon size={15} /> {pick(info.cs, info.en)}
                  </span>
                );
              })}
            </div>

            <h3 className="display mt-4" style={{ fontSize: "1.3rem" }}>
              {t("room.goodToKnow")}
            </h3>
            <div className="distance-list mt-2">
              <div className="distance-row">
                <span>{t("room.checkIn")}</span>
                <span>15:00</span>
              </div>
              <div className="distance-row">
                <span>{t("room.checkOut")}</span>
                <span>11:00</span>
              </div>
              <div className="distance-row">
                <span>{t("room.minStay")}</span>
                <span>1 {t("common.night")}</span>
              </div>
              <div className="distance-row">
                <span>{t("room.maxStay")}</span>
                <span>21 {t("common.nights")}</span>
              </div>
              {room.bathroom === "shared" ? (
                <div className="distance-row">
                  <span>{t("common.bathroom")}</span>
                  <span>{t("room.sharedBathNote")}</span>
                </div>
              ) : null}
            </div>
            <p className="text-small text-muted mt-2">{t("room.taxesNote")}</p>
          </div>

          <aside className="booking-panel" aria-label={t("booking.title")}>
            <div className="booking-panel-price">
              <strong>{formatMoney(room.priceCents, currency, rate, lang)}</strong>
              <span>{t("common.perNight")}</span>
            </div>
            <p className="text-small text-muted" style={{ marginTop: -8, marginBottom: 14 }}>
              + {formatMoney(room.cleaningFeeCents, currency, rate, lang)} {t("room.cleaningFee").toLowerCase()}
            </p>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="detail-in">{t("room.checkIn")}</label>
                <input
                  id="detail-in"
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(event) => {
                    setCheckIn(event.target.value);
                    if (event.target.value >= checkOut) {
                      setCheckOut(addDaysISO(event.target.value, 2));
                    }
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor="detail-out">{t("room.checkOut")}</label>
                <input
                  id="detail-out"
                  type="date"
                  min={addDaysISO(checkIn, 1)}
                  value={checkOut}
                  onChange={(event) => setCheckOut(event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="detail-adults">{t("common.adults")}</label>
                <select
                  id="detail-adults"
                  value={adults}
                  onChange={(event) => setAdults(Number(event.target.value))}
                >
                  {Array.from({ length: Math.min(8, room.capacityAdults) }, (_, i) => i + 1).map(
                    (n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div className="field">
                <label htmlFor="detail-children">{t("common.children")}</label>
                <select
                  id="detail-children"
                  value={children}
                  onChange={(event) => setChildren(Number(event.target.value))}
                >
                  {Array.from({ length: room.capacityChildren + 1 }, (_, i) => i).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {hasDates && search ? (
              <div className="mt-2">
                {quoteLoading ? (
                  <p className="text-small text-muted">{t("booking.quoteLoading")}</p>
                ) : quoteError ? (
                  <div className="form-message form-message-error">{quoteError}</div>
                ) : quote ? (
                  <div className="price-lines">
                    <div className="price-line">
                      <span>
                        {formatMoney(room.priceCents, currency, rate, lang)} × {quote.nights}{" "}
                        {quote.nights === 1 ? t("common.night") : t("common.nights")}
                      </span>
                      <span>{formatMoney(quote.accommodationCents, currency, rate, lang)}</span>
                    </div>
                    <div className="price-line">
                      <span>{t("booking.cleaning")}</span>
                      <span>{formatMoney(quote.cleaningCents, currency, rate, lang)}</span>
                    </div>
                    {quote.discountCents > 0 ? (
                      <div className="price-line price-line-discount">
                        <span>{t("booking.discount")}</span>
                        <span>− {formatMoney(quote.discountCents, currency, rate, lang)}</span>
                      </div>
                    ) : null}
                    <div className="price-total">
                      <span>{t("common.total")}</span>
                      <strong>{formatMoney(quote.totalCents, currency, rate, lang)}</strong>
                    </div>
                    {availability ? (
                      <p className="text-small" style={{ color: "var(--success)" }}>
                        <Check size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                        {availability.availableUnits} {t("room.freeUnits")}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="text-small text-muted mt-2">
                <CalendarDays size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                {t("room.selectDates")}
              </p>
            )}

            <button type="button" className="btn btn-olive btn-block mt-3" onClick={bookNow}>
              {t("room.bookThisRoom")} <ArrowRight size={16} />
            </button>
            {nights > 0 ? (
              <p className="text-small text-muted text-center mt-1">
                {formatDateRange(checkIn, checkOut, lang)} · {nights}{" "}
                {nights === 1 ? t("common.night") : t("common.nights")}
              </p>
            ) : null}
            <div className="demo-note">{t("booking.demoNotice")}</div>
          </aside>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section section-cream-deep">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">{t("nav.rooms")}</span>
                <h2 className="display mt-2">{lang === "cs" ? "Další pokoje v domě" : "More rooms in the house"}</h2>
              </div>
              <div className="section-head-actions">
                <Link to="/rooms" className="text-link">
                  {t("room.back")} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
            <div className="room-grid">
              {related.map((item) => (
                <RoomCard
                  key={item.id}
                  room={item}
                  search={search ? { ...search } : null}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {lightbox !== null ? (
        <Lightbox
          images={gallery}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onIndexChange={setLightbox}
        />
      ) : null}
    </>
  );
}
