import { Link } from "react-router-dom";
import { ArrowUpRight, Bath, BedDouble, Ruler, Users } from "lucide-react";
import type { RoomWithAvailability, SearchState } from "../lib/types";
import { useI18n } from "../lib/i18n";
import { useCurrency } from "../lib/site";
import { formatMoney, nightsBetween } from "../lib/format";
import { searchToParams } from "../lib/url";

interface Props {
  room: RoomWithAvailability;
  search?: SearchState | null;
  showUnavailable?: boolean;
}

export default function RoomCard({ room, search, showUnavailable = false }: Props) {
  const { t, lang, pick } = useI18n();
  const { currency, rate } = useCurrency();
  const query = searchToParams(search).toString();
  const suffix = query ? `?${query}` : "";
  const unavailable = room.availability ? !room.availability.available : false;
  const tooSmall = room.availability ? !room.availability.fits : false;
  const nights = search ? nightsBetween(search.checkIn, search.checkOut) : 0;

  if (unavailable && !showUnavailable) return null;

  return (
    <article className="room-card">
      <div className="room-card-media">
        <Link to={`/rooms/${room.slug}${suffix}`} tabIndex={-1} aria-hidden="true">
          <img
            src={room.image}
            alt={pick(room.nameCs, room.nameEn)}
            loading="lazy"
            decoding="async"
          />
        </Link>
        {room.availability ? (
          <span
            className={`badge badge-float ${unavailable ? "badge-danger" : ""}`}
            style={unavailable ? undefined : { background: "rgba(255,253,248,.94)", color: "var(--gold-accents)" }}
          >
            {unavailable
              ? t("common.unavailable")
              : tooSmall
                ? t("rooms.notForParty")
                : `${room.availability.availableUnits} ${t("rooms.available")}`}
          </span>
        ) : null}
      </div>
      <div className="room-card-body">
        <div className="room-card-top">
          <h3 className="room-card-title">
            <Link to={`/rooms/${room.slug}${suffix}`} style={{ textDecoration: "none" }}>
              {pick(room.nameCs, room.nameEn)}
            </Link>
          </h3>
          <div className="room-card-price">
            <strong>{formatMoney(room.priceCents, currency, rate, lang)}</strong>
            <span>{t("common.perNight")}</span>
          </div>
        </div>
        <p className="room-card-desc">{pick(room.descCs, room.descEn)}</p>
        <div className="room-card-specs">
          <span>
            <Users size={14} /> {room.capacityAdults + room.capacityChildren}
          </span>
          <span>
            <Ruler size={14} /> {room.sizeM2} m²
          </span>
          <span>
            <BedDouble size={14} /> {pick(room.bedCs, room.bedEn)}
          </span>
          <span>
            <Bath size={14} />{" "}
            {room.bathroom === "private" ? t("common.private") : t("common.shared")}
          </span>
        </div>
        <div className="room-card-foot">
          {room.quote && nights > 0 ? (
            <span className="text-small text-muted">
              {nights} {nights === 1 ? t("common.night") : t("common.nights")} ·{" "}
              <strong style={{ color: "var(--ink)" }}>
                {formatMoney(room.quote.totalCents, currency, rate, lang)}
              </strong>
            </span>
          ) : (
            <span />
          )}
          {unavailable || tooSmall ? (
            <Link to={`/rooms/${room.slug}${suffix}`} className="btn btn-ghost btn-sm">
              {t("common.details")}
            </Link>
          ) : (
            <Link
              to={`/booking?room=${room.slug}${query ? `&${query}` : ""}`}
              className="btn btn-gold btn-sm"
            >
              {t("common.select")} <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
