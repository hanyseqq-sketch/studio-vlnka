import { useEffect, useState } from "react";
import { Check, RefreshCw, Save } from "lucide-react";
import { errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";

interface ContentRow {
  key: string;
  cs: string;
  en: string;
  updatedAt: string;
}

const LABELS: Record<string, string> = {
  hero_eyebrow: "Hero — nadpis nad titulkem",
  hero_title: "Hero — hlavní titulek",
  hero_lead: "Hero — úvodní odstavec",
  intro_title: "Úvod — titulek",
  intro_text: "Úvod — text",
  story_title: "Příběh — titulek",
  story_lead: "Příběh — úvod",
  story_body: "Příběh — text",
};

export default function ContentAdmin() {
  const { request } = useAdminAuth();
  const [rows, setRows] = useState<ContentRow[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { cs: string; en: string }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await request<{ content: ContentRow[] }>("/api/admin/content");
      setRows(data.content);
      setDrafts(
        Object.fromEntries(data.content.map((row) => [row.key, { cs: row.cs, en: row.en }]))
      );
    } catch (err) {
      setError(errorMessage(err, "Obsah se nepodařilo načíst."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save(key: string) {
    const draft = drafts[key];
    if (!draft) return;
    setSavingKey(key);
    setSavedKey(null);
    setError("");
    try {
      await request(`/api/admin/content/${encodeURIComponent(key)}`, {
        method: "PUT",
        body: { cs: draft.cs, en: draft.en },
      });
      setSavedKey(key);
      window.setTimeout(() => setSavedKey((current) => (current === key ? null : current)), 2500);
    } catch (err) {
      setError(errorMessage(err, "Text se nepodařilo uložit."));
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Texty na úvodní stránce</h2>
          <p>Texty se zobrazují v češtině i angličtině. Prázdné pole vrátí výchozí text šablony.</p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()}>
          <RefreshCw size={14} /> Obnovit
        </button>
      </div>

      {error ? (
        <p className="form-message form-message-error mb-2" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="skeleton" style={{ height: 320 }} />
      ) : rows.length === 0 ? (
        <div className="admin-empty">Zatím žádné texty.</div>
      ) : (
        <div style={{ display: "grid", gap: 18 }}>
          {rows.map((row) => {
            const draft = drafts[row.key] ?? { cs: row.cs, en: row.en };
            const dirty = draft.cs !== row.cs || draft.en !== row.en;
            return (
              <div key={row.key} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 18 }}>
                <div className="admin-card-head" style={{ marginBottom: 8 }}>
                  <div>
                    <h2 style={{ fontSize: "1rem" }}>{LABELS[row.key] ?? row.key}</h2>
                    <p className="mono" style={{ fontSize: ".7rem" }}>
                      {row.key}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {savedKey === row.key ? (
                      <span className="text-small" style={{ color: "var(--success)" }}>
                        <Check size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                        Uloženo
                      </span>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={!dirty || savingKey === row.key}
                      onClick={() => void save(row.key)}
                    >
                      <Save size={14} /> {savingKey === row.key ? "Ukládám…" : "Uložit"}
                    </button>
                  </div>
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor={`content-cs-${row.key}`}>Čeština</label>
                    <textarea
                      id={`content-cs-${row.key}`}
                      value={draft.cs}
                      rows={3}
                      onChange={(event) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [row.key]: { ...draft, cs: event.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`content-en-${row.key}`}>English</label>
                    <textarea
                      id={`content-en-${row.key}`}
                      value={draft.en}
                      rows={3}
                      onChange={(event) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [row.key]: { ...draft, en: event.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="admin-note">
        Změny se na veřejném webu projeví po obnovení stránky. Demo ukládá texty do lokální
        databáze.
      </p>
    </div>
  );
}
