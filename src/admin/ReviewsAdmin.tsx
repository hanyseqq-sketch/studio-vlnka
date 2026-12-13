import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";
import AdminModal from "./AdminModal";
import Stars from "../components/Stars";
import { formatDate } from "../lib/format";

interface AdminReview {
  id: number;
  author: string;
  country: string;
  rating: number;
  textCs: string;
  textEn: string;
  stayDate: string;
  source: string;
  published: boolean;
  demo: boolean;
}

interface ReviewForm {
  author: string;
  country: string;
  rating: string;
  stay_date: string;
  source: string;
  text_cs: string;
  text_en: string;
  published: boolean;
  demo: boolean;
}

const EMPTY: ReviewForm = {
  author: "",
  country: "",
  rating: "5",
  stay_date: new Date().toISOString().slice(0, 10),
  source: "Ukázková recenze",
  text_cs: "",
  text_en: "",
  published: true,
  demo: true,
};

export default function ReviewsAdmin() {
  const { request } = useAdminAuth();
  const [rows, setRows] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<{ id: number | null; form: ReviewForm } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await request<{ reviews: AdminReview[] }>("/api/admin/reviews");
      setRows(data.reviews);
    } catch (err) {
      setError(errorMessage(err, "Recenze se nepodařilo načíst."));
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!editing) return;
    const f = editing.form;
    setSaving(true);
    setFormError("");
    try {
      const body = {
        author: f.author.trim(),
        country: f.country.trim(),
        rating: Number(f.rating),
        text_cs: f.text_cs.trim(),
        text_en: f.text_en.trim(),
        stay_date: f.stay_date,
        source: f.source.trim(),
        published: f.published,
        demo: f.demo,
      };
      if (editing.id === null) {
        await request("/api/admin/reviews", { method: "POST", body });
        setNotice("Recenze byla vytvořena.");
      } else {
        await request(`/api/admin/reviews/${editing.id}`, { method: "PUT", body });
        setNotice("Recenze byla uložena.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(errorMessage(err, "Recenzi se nepodařilo uložit."));
    } finally {
      setSaving(false);
    }
  }

  async function remove(review: AdminReview) {
    if (!window.confirm(`Smazat recenzi od ${review.author}?`)) return;
    try {
      await request(`/api/admin/reviews/${review.id}`, { method: "DELETE" });
      setNotice("Recenze byla smazána.");
      setRows((prev) => prev.filter((row) => row.id !== review.id));
    } catch (err) {
      setError(errorMessage(err, "Recenzi se nepodařilo smazat."));
    }
  }

  function update<K extends keyof ReviewForm>(key: K, value: ReviewForm[K]) {
    setEditing((prev) => (prev ? { ...prev, form: { ...prev.form, [key]: value } } : prev));
  }

  return (
    <>
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Ukázkové recenze</h2>
            <p>Recenze se na webu zobrazují jako ukázkové, nikoli ověřené od skutečných hostů.</p>
          </div>
          <div className="flex gap-1">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()}>
              <RefreshCw size={14} /> Obnovit
            </button>
            <button
              type="button"
              className="btn btn-olive btn-sm"
              onClick={() => {
                setEditing({ id: null, form: { ...EMPTY } });
                setFormError("");
              }}
            >
              <Plus size={14} /> Nová recenze
            </button>
          </div>
        </div>

        {notice ? <p className="form-message form-message-success mb-2">{notice}</p> : null}
        {error ? (
          <p className="form-message form-message-error mb-2" role="alert">
            {error}
          </p>
        ) : null}

        {loading ? (
          <div className="skeleton" style={{ height: 240 }} />
        ) : rows.length === 0 ? (
          <div className="admin-empty">Zatím žádné recenze.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Autor</th>
                  <th>Hodnocení</th>
                  <th>Pobyt</th>
                  <th>Zdroj</th>
                  <th>Zveřejněno</th>
                  <th>Akce</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((review) => (
                  <tr key={review.id}>
                    <td>
                      <span className="cell-strong">{review.author}</span>
                      <span className="cell-muted" style={{ display: "block" }}>
                        {review.country}
                      </span>
                    </td>
                    <td>
                      <Stars rating={review.rating} size={12} />
                    </td>
                    <td>{formatDate(review.stayDate, "cs")}</td>
                    <td>{review.source}</td>
                    <td>
                      <span className={`badge ${review.published ? "badge-success" : "badge-muted"}`}>
                        {review.published ? "Ano" : "Ne"}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setEditing({
                              id: review.id,
                              form: {
                                author: review.author,
                                country: review.country,
                                rating: String(review.rating),
                                stay_date: review.stayDate,
                                source: review.source,
                                text_cs: review.textCs,
                                text_en: review.textEn,
                                published: review.published,
                                demo: review.demo,
                              },
                            });
                            setFormError("");
                          }}
                        >
                          <Pencil size={14} /> Upravit
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm admin-danger"
                          onClick={() => void remove(review)}
                        >
                          <Trash2 size={14} /> Smazat
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing ? (
        <AdminModal
          title={editing.id === null ? "Nová recenze" : "Upravit recenzi"}
          onClose={() => setEditing(null)}
          wide
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="rev-author">Autor *</label>
              <input
                id="rev-author"
                value={editing.form.author}
                onChange={(event) => update("author", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="rev-country">Země *</label>
              <input
                id="rev-country"
                value={editing.form.country}
                onChange={(event) => update("country", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="rev-rating">Hodnocení *</label>
              <select
                id="rev-rating"
                value={editing.form.rating}
                onChange={(event) => update("rating", event.target.value)}
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} / 5
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="rev-date">Datum pobytu *</label>
              <input
                id="rev-date"
                type="date"
                value={editing.form.stay_date}
                onChange={(event) => update("stay_date", event.target.value)}
              />
            </div>
            <div className="field field-full">
              <label htmlFor="rev-text-cs">Text (CS) *</label>
              <textarea
                id="rev-text-cs"
                value={editing.form.text_cs}
                onChange={(event) => update("text_cs", event.target.value)}
              />
            </div>
            <div className="field field-full">
              <label htmlFor="rev-text-en">Text (EN) *</label>
              <textarea
                id="rev-text-en"
                value={editing.form.text_en}
                onChange={(event) => update("text_en", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="rev-source">Zdroj *</label>
              <input
                id="rev-source"
                value={editing.form.source}
                onChange={(event) => update("source", event.target.value)}
              />
            </div>
            <div className="field">
              <label>Vlajky</label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={editing.form.published}
                  onChange={(event) => update("published", event.target.checked)}
                />
                Zveřejněno na webu
              </label>
              <label className="checkbox mt-1">
                <input
                  type="checkbox"
                  checked={editing.form.demo}
                  onChange={(event) => update("demo", event.target.checked)}
                />
                Ukázková recenze (demo)
              </label>
            </div>
          </div>

          {formError ? (
            <p className="form-message form-message-error mt-2" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
              Zrušit
            </button>
            <button
              type="button"
              className="btn btn-olive"
              onClick={() => void save()}
              disabled={saving}
            >
              {saving ? "Ukládám…" : "Uložit recenzi"}
            </button>
          </div>
        </AdminModal>
      ) : null}
    </>
  );
}
