import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { useSite } from "../lib/site";
import { addDaysISO, todayISO } from "../lib/format";
import type { SearchState } from "../lib/types";

interface Props {
  defaults?: Partial<SearchState>;
  roomSlug?: string;
  compact?: boolean;
  id?: string;
}

function parseGuest(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export default function BookingBar({ defaults, roomSlug, compact = false, id }: Props) {
  const { t, lang } = useI18n();
  const { settings } = useSite();
  const navigate = useNavigate();
  const today = todayISO();
  const [checkIn, setCheckIn] = useState(defaults?.checkIn ?? addDaysISO(today, 7));
  const [checkOut, setCheckOut] = useState(defaults?.checkOut ?? addDaysISO(today, 9));
  const [adults, setAdults] = useState(parseGuest(String(defaults?.adults), 2));
  const [children, setChildren] = useState(parseGuest(String(defaults?.children), 0));
  const [rooms, setRooms] = useState(parseGuest(String(defaults?.rooms), 1));
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!checkIn || !checkOut) {
      setError(lang === "en" ? "Choose both dates." : "Zvolte datum příjezdu i odjezdu.");
      return;
    }
    if (checkIn < today) {
      setError(
        lang === "en" ? "Check-in cannot be in the past." : "Datum příjezdu nesmí být v minulosti."
      );
      return;
    }
    if (checkOut <= checkIn) {
      setError(
        lang === "en"
          ? "Check-out must be after check-in."
          : "Datum odjezdu musí být po datu příjezdu."
      );
      return;
    }
    const params = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
      adults: String(adults),
      children: String(children),
      rooms: String(rooms),
    });
    if (roomSlug) {
      params.set("room", roomSlug);
      navigate(`/booking?${params.toString()}`);
    } else {
      navigate(`/rooms?${params.toString()}`);
    }
  }

  const maxRooms = Math.min(6, Math.max(1, settings.maxRooms));

  return (
    <form
      id={id}
      className={`booking-bar${compact ? " booking-bar-compact" : ""}`}
      onSubmit={submit}
      noValidate
      aria-label={t("booking.title")}
    >
      <div className="booking-field">
        <label htmlFor={`${id ?? "bb"}-in`}>{t("common.checkIn")}</label>
        <input
          id={`${id ?? "bb"}-in`}
          type="date"
          value={checkIn}
          min={today}
          onChange={(event) => {
            setCheckIn(event.target.value);
            if (event.target.value >= checkOut) {
              setCheckOut(addDaysISO(event.target.value, 2));
            }
          }}
          required
        />
      </div>
      <div className="booking-field">
        <label htmlFor={`${id ?? "bb"}-out`}>{t("common.checkOut")}</label>
        <input
          id={`${id ?? "bb"}-out`}
          type="date"
          value={checkOut}
          min={checkIn ? addDaysISO(checkIn, 1) : addDaysISO(today, 1)}
          onChange={(event) => setCheckOut(event.target.value)}
          required
        />
      </div>
      <div className="booking-field">
        <label htmlFor={`${id ?? "bb"}-adults`}>{t("common.adults")}</label>
        <select
          id={`${id ?? "bb"}-adults`}
          value={adults}
          onChange={(event) => setAdults(Number(event.target.value))}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="booking-field">
        <label htmlFor={`${id ?? "bb"}-children`}>{t("common.children")}</label>
        <select
          id={`${id ?? "bb"}-children`}
          value={children}
          onChange={(event) => setChildren(Number(event.target.value))}
        >
          {[0, 1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="booking-field">
        <label htmlFor={`${id ?? "bb"}-rooms`}>{t("common.rooms")}</label>
        <select
          id={`${id ?? "bb"}-rooms`}
          value={rooms}
          onChange={(event) => setRooms(Number(event.target.value))}
        >
          {Array.from({ length: maxRooms }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn btn-olive">
        <Search size={17} />
        {roomSlug ? t("common.checkAvailability") : t("common.search")}
      </button>
      {error ? (
        <p className="booking-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
