import { useEffect, useState } from "react";
import { Quote } from "lucide-react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import type { Review, ReviewAggregate } from "../lib/types";
import { formatDateShort } from "../lib/format";
import Stars from "./Stars";

export default function ReviewsSection() {
  const { t, lang, pick } = useI18n();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [aggregate, setAggregate] = useState<ReviewAggregate | null>(null);
  const [filter, setFilter] = useState<"all" | 5 | 4>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api<{ reviews: Review[]; aggregate: ReviewAggregate }>("/api/reviews")
      .then((data) => {
        if (!alive) return;
        setReviews(data.reviews);
        setAggregate(data.aggregate);
      })
      .catch(() => {
        /* leave empty state */
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const visible = reviews.filter((review) => (filter === "all" ? true : review.rating === filter));

  return (
    <div id="reviews">
      <div className="reviews-summary">
        <div className="reviews-score">
          <strong>{aggregate?.average ? aggregate.average.toFixed(1) : "—"}</strong>
          <div>
            <Stars rating={aggregate?.average ?? 0} />
            <span className="text-small text-muted" style={{ display: "block" }}>
              {aggregate ? `${aggregate.count} ${t("reviews.demo").toLowerCase()}` : ""}
            </span>
          </div>
        </div>
        <div className="filters-spacer" />
        <div className="gallery-filters" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className="chip"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            {t("reviews.all")}
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={filter === 5}
            onClick={() => setFilter(5)}
          >
            {t("reviews.five")}
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={filter === 4}
            onClick={() => setFilter(4)}
          >
            {t("reviews.four")}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="reviews-grid">
          {[1, 2, 3].map((key) => (
            <div key={key} className="skeleton" style={{ height: 200 }} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <p className="text-muted">{t("reviews.none")}</p>
      ) : (
        <div className="reviews-grid">
          {visible.slice(0, 6).map((review) => (
            <article key={review.id} className="review-card">
              <Quote size={20} style={{ color: "var(--terracotta)" }} aria-hidden="true" />
              <p className="review-text">{pick(review.textCs, review.textEn)}</p>
              <div className="review-meta">
                <div className="review-author">
                  {review.author}
                  <span>
                    {review.country} · {formatDateShort(review.stayDate, lang)}
                  </span>
                </div>
                <Stars rating={review.rating} size={12} />
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="text-small text-muted mt-3" style={{ maxWidth: "62ch" }}>
        {lang === "cs"
          ? "Recenze jsou ukázkové a slouží k předvedení rozhraní. Nejde o ověřená hodnocení skutečných hostů."
          : "These reviews are samples used to demonstrate the interface. They are not verified ratings from real guests."}
      </p>
    </div>
  );
}
