import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, SlidersHorizontal } from "lucide-react";
import { api, errorMessage } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";
import { formatDateRange, nightsBetween } from "../lib/format";
import { hasDateQuery, parseSearch } from "../lib/url";
import type { RoomWithAvailability } from "../lib/types";
import BookingBar from "../components/BookingBar";
import RoomCard from "../components/RoomCard";

export default function Rooms() {
  const { t, lang } = useI18n();
  usePageMeta(lang === "cs" ? "Pokoje — Primavera Hostel" : "Rooms — Primavera Hostel");

  const [searchParams] = useSearchParams();
  const hasDates = hasDateQuery(searchParams);
  const search = hasDates ? parseSearch(searchParams) : null;

  const [rooms, setRooms] = useState<RoomWithAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [capacity, setCapacity] = useState("any");
  const [bathroom, setBathroom] = useState("any");
  const [maxPrice, setMaxPrice] = useState("any");
  const [sort, setSort] = useState("recommended");
  const [showUnavailable, setShowUnavailable] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    const query = hasDates ? `?${searchParams.toString()}` : "";
    api<{ rooms: RoomWithAvailability[] }>(`/api/rooms${query}`)
      .then((data) => {
        if (alive) setRooms(data.rooms);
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
  }, [searchParams, hasDates, t]);

  const filtered = useMemo(() => {
    let list = rooms.filter((room) => {
      const totalCapacity = room.capacityAdults + room.capacityChildren;
      if (capacity !== "any" && totalCapacity < Number(capacity)) return false;
      if (bathroom !== "any" && room.bathroom !== bathroom) return false;
      if (maxPrice !== "any" && room.priceCents > Number(maxPrice) * 100) return false;
      if (!showUnavailable && room.availability && !room.availability.available) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === "price-asc") return a.priceCents - b.priceCents;
      if (sort === "price-desc") return b.priceCents - a.priceCents;
      if (sort === "size") return b.sizeM2 - a.sizeM2;
      return a.sort - b.sort;
    });
    return list;
  }, [rooms, capacity, bathroom, maxPrice, sort, showUnavailable]);

  const nights = search ? nightsBetween(search.checkIn, search.checkOut) : 0;

  function resetFilters() {
    setCapacity("any");
    setBathroom("any");
    setMaxPrice("any");
    setSort("recommended");
    setShowUnavailable(false);
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{t("nav.home")}</Link>
            <span aria-hidden="true">/</span>
            <span>{t("nav.rooms")}</span>
          </nav>
          <span className="eyebrow">{lang === "cs" ? "Šest typů pokojů" : "Six room types"}</span>
          <h1 className="display mt-2">{t("rooms.title")}</h1>
          <p className="lead">{t("rooms.subtitle")}</p>
        </div>
      </section>

      <section className="container section-tight">
        <BookingBar
          key={searchParams.toString()}
          defaults={search ?? undefined}
          id="rooms-booking"
        />

        {hasDates && search ? (
          <div className="form-message form-message-info mt-2" role="status">
            <CalendarDays size={16} />
            <span>
              {formatDateRange(search.checkIn, search.checkOut, lang)} · {nights}{" "}
              {nights === 1 ? t("common.night") : t("common.nights")} · {search.adults}{" "}
              {t("common.adults").toLowerCase()} · {search.rooms} {t("common.rooms")}
            </span>
          </div>
        ) : (
          <div className="form-message form-message-info mt-2" role="status">
            <CalendarDays size={16} />
            <span>{t("rooms.chooseDatesText")}</span>
          </div>
        )}

        <div className="filters mt-3">
          <div className="filter-field">
            <label htmlFor="filter-capacity">{t("rooms.filterCapacity")}</label>
            <select
              id="filter-capacity"
              value={capacity}
              onChange={(event) => setCapacity(event.target.value)}
            >
              <option value="any">{t("rooms.anyCapacity")}</option>
              <option value="2">{t("rooms.upTo2")}</option>
              <option value="3">{t("rooms.upTo3")}</option>
              <option value="4">{t("rooms.upTo4")}</option>
            </select>
          </div>
          <div className="filter-field">
            <label htmlFor="filter-bathroom">{t("rooms.filterBathroom")}</label>
            <select
              id="filter-bathroom"
              value={bathroom}
              onChange={(event) => setBathroom(event.target.value)}
            >
              <option value="any">{t("rooms.anyBathroom")}</option>
              <option value="private">{t("rooms.privateOnly")}</option>
              <option value="shared">{t("rooms.sharedOnly")}</option>
            </select>
          </div>
          <div className="filter-field">
            <label htmlFor="filter-price">{t("rooms.filterPrice")}</label>
            <select
              id="filter-price"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            >
              <option value="any">{lang === "cs" ? "Bez omezení" : "No limit"}</option>
              <option value="65">≤ 65 €</option>
              <option value="85">≤ 85 €</option>
              <option value="105">≤ 105 €</option>
              <option value="135">≤ 135 €</option>
            </select>
          </div>
          <div className="filter-field">
            <label htmlFor="filter-sort">{t("rooms.sort")}</label>
            <select id="filter-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="recommended">{t("rooms.sortRecommended")}</option>
              <option value="price-asc">{t("rooms.sortPriceAsc")}</option>
              <option value="price-desc">{t("rooms.sortPriceDesc")}</option>
              <option value="size">{t("rooms.sortSize")}</option>
            </select>
          </div>
          <div className="filters-spacer" />
          <div className="filters-meta">
            <label className="checkbox">
              <input
                type="checkbox"
                checked={showUnavailable}
                onChange={(event) => setShowUnavailable(event.target.checked)}
              />
              {showUnavailable ? t("rooms.hideUnavailable") : t("rooms.showUnavailable")}
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between wrap gap-2 mb-3">
          <p className="text-small text-muted" aria-live="polite">
            <SlidersHorizontal size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
            {filtered.length} {t("rooms.results")}
          </p>
        </div>

        {error ? (
          <div className="state">
            <h2>{t("common.error")}</h2>
            <p>{error}</p>
            <button
              type="button"
              className="btn btn-olive"
              onClick={() => window.location.reload()}
            >
              {t("common.retry")}
            </button>
          </div>
        ) : loading ? (
          <div className="room-grid">
            {[1, 2, 3, 4, 5, 6].map((key) => (
              <div key={key} className="skeleton" style={{ height: 420 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="state">
            <div className="state-icon">
              <SlidersHorizontal size={24} />
            </div>
            <h2>{t("rooms.noResults")}</h2>
            <p>{t("rooms.noResultsText")}</p>
            <button type="button" className="btn btn-olive" onClick={resetFilters}>
              {t("rooms.reset")}
            </button>
          </div>
        ) : (
          <div className="room-grid">
            {filtered.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                search={search}
                showUnavailable={showUnavailable}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
