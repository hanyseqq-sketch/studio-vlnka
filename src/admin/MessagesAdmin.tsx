import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Inbox, Mail, RefreshCw, RotateCcw } from "lucide-react";
import { errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";
import { formatDateTime } from "../lib/format";

interface AdminMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  handled: boolean;
}

export default function MessagesAdmin() {
  const { request } = useAdminAuth();
  const [rows, setRows] = useState<AdminMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "handled">("all");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await request<{ messages: AdminMessage[] }>("/api/admin/messages");
      setRows(data.messages);
    } catch (err) {
      setError(errorMessage(err, "Zprávy se nepodařilo načíst."));
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleHandled(message: AdminMessage) {
    setBusyId(message.id);
    setError("");
    try {
      await request(`/api/admin/messages/${message.id}`, {
        method: "PATCH",
        body: { handled: !message.handled },
      });
      setRows((prev) =>
        prev.map((row) => (row.id === message.id ? { ...row, handled: !row.handled } : row))
      );
    } catch (err) {
      setError(errorMessage(err, "Zprávu se nepodařilo upravit."));
    } finally {
      setBusyId(null);
    }
  }

  const visible = useMemo(() => {
    if (filter === "open") return rows.filter((row) => !row.handled);
    if (filter === "handled") return rows.filter((row) => row.handled);
    return rows;
  }, [rows, filter]);

  const openCount = rows.filter((row) => !row.handled).length;

  return (
    <div className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Zprávy z kontaktního formuláře</h2>
          <p>
            {openCount === 0 ? "Vše je vyřízené." : `${openCount} nevyřízených zpráv.`} Demo
            neposílá odpovědi e-mailem.
          </p>
        </div>
        <div className="flex gap-1">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()}>
            <RefreshCw size={14} /> Obnovit
          </button>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="field">
          <label htmlFor="msg-filter">Zobrazit</label>
          <select
            id="msg-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value as typeof filter)}
          >
            <option value="all">Všechny ({rows.length})</option>
            <option value="open">Nevyřízené ({openCount})</option>
            <option value="handled">Vyřízené ({rows.length - openCount})</option>
          </select>
        </div>
      </div>

      {error ? (
        <p className="form-message form-message-error mb-2" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="skeleton" style={{ height: 280 }} />
      ) : visible.length === 0 ? (
        <div className="admin-empty">
          <Inbox size={22} style={{ marginBottom: 8 }} />
          <div>
            {rows.length === 0
              ? "Zatím žádné zprávy. Odešlete zkušební zprávu z kontaktního formuláře."
              : "V tomto filtru nejsou žádné zprávy."}
          </div>
        </div>
      ) : (
        <div className="availability-list">
          {visible.map((message) => (
            <div
              key={message.id}
              className="availability-row"
              style={{ alignItems: "flex-start", opacity: message.handled ? 0.68 : 1 }}
            >
              <div style={{ minWidth: 0 }}>
                <strong>
                  {message.subject}
                  {!message.handled ? (
                    <span className="badge badge-terracotta" style={{ marginLeft: 8 }}>
                      Nová
                    </span>
                  ) : null}
                </strong>
                <span>
                  {message.name} ·{" "}
                  <a href={`mailto:${message.email}`} className="text-link">
                    <Mail size={12} style={{ verticalAlign: "-1px", marginRight: 3 }} />
                    {message.email}
                  </a>{" "}
                  · {formatDateTime(message.createdAt, "cs")}
                </span>
                <p className="text-small mt-1" style={{ margin: 0, color: "var(--ink-soft)" }}>
                  {message.message}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={busyId === message.id}
                onClick={() => void toggleHandled(message)}
              >
                {message.handled ? (
                  <>
                    <RotateCcw size={14} /> Vrátit
                  </>
                ) : (
                  <>
                    <Check size={14} /> Vyřízeno
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
