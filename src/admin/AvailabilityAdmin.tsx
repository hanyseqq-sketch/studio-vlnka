import { useCallback, useEffect, useState } from "react";
import { CalendarOff, Plus, RefreshCw, Trash2 } from "lucide-react";
import { errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";
import type { Block, Room } from "../lib/types";
import { addDaysISO, formatDate, todayISO } from "../lib/format";
import StatusBadge from "./StatusBadge";

interface AvailabilityResponse {
  from: string;
  to: string;
  rooms: Room[];
  blocks: Block[];
  reservations: Array<{
    id: number;
    code: string;
    roomId: number;
    roomsCount: number;
    checkIn: string;
    checkOut: string;
    status: string;
    guest: string;
    adults: number;
    children: number;
  }>;
}

export default function AvailabilityAdmin() {
  const { request } = useAdminAuth();
  const today = todayISO();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDaysISO(today, 90));
  const [data, setData] = useState<AvailabilityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    roomId: "",
    startDate: addDaysISO(today, 1),
    endDate: addDaysISO(today, 3),
    reason: "",
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await request<AvailabilityResponse>(
        `/api/admin/availability?from=${from}&to=${to}`
      );
      setData(result);
      if (!form.roomId && result.rooms[0]) {
        setForm((prev) => ({ ...prev, roomId: String(result.rooms[0].id) }));
      }
    } catch (err) {
      setError(errorMessage(err, "Dostupnost se nepodařilo načíst."));
    } finally {
      setLoading(false);
    }
  }, [request, from, to, form.roomId]);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  async function createBlock() {
    setFormError("");
    setNotice("");
    if (!form.roomId) {
      setFormError("Vyberte pokoj.");
      return;
    }
    if (form.startDate >= form.endDate) {
      setFormError("Konec uzávěrky musí být po začátku.");
      return;
    }
    setSaving(true);
    try {
      await request("/api/admin/availability", {
        method: "POST",
        body: {
          roomId: Number(form.roomId),
          startDate: form.startDate,
          endDate: form.endDate,
          reason: form.reason.trim(),
        },
      });
      setNotice("Uzávěrka byla vytvořena.");
      setForm((prev) => ({ ...prev, reason: "" }));
      await load();
    } catch (err) {
      setFormError(errorMessage(err, "Uzávěrku se nepodařilo vytvořit."));
    } finally {
      setSaving(false);
    }
  }

  async function removeBlock(block: Block) {
    if (!window.confirm(`Smazat uzávěrku ${block.roomName} (${block.startDate} – ${block.endDate})?`)) {
      return;
    }
    try {
      await request(`/api/admin/availability/${block.id}`, { method: "DELETE" });
      setNotice("Uzávěrka byla smazána.");
      await load();
    } catch (err) {
      setError(errorMessage(err, "Uzávěrku se nepodařilo smazat."));
    }
  }

  return (
    <>
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Období</h2>
            <p>Uzávěrky a rezervace, které se v období překrývají.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()}>
            <RefreshCw size={14} /> Obnovit
          </button>
        </div>
        <div className="admin-toolbar" style={{ marginBottom: 0 }}>
          <div className="field">
            <label htmlFor="avail-from">Od</label>
            <input
              id="avail-from"
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="avail-to">Do</label>
            <input
              id="avail-to"
              type="date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />
          </div>
        </div>
        {error ? (
          <p className="form-message form-message-error mt-2" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="admin-cols">
        <div>
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Uzávěrky</h2>
                <p>Termíny, kdy pokoj nelze rezervovat (údržba, soukromé využití).</p>
              </div>
              <CalendarOff size={18} />
            </div>

            {notice ? <p className="form-message form-message-success mb-2">{notice}</p> : null}
            {loading ? (
              <div className="skeleton" style={{ height: 140 }} />
            ) : !data || data.blocks.length === 0 ? (
              <div className="admin-empty">V tomto období nejsou žádné uzávěrky.</div>
            ) : (
              <div className="availability-list">
                {data.blocks.map((block) => (
                  <div className="availability-row" key={block.id}>
                    <div>
                      <strong>{block.roomName}</strong>
                      <span>
                        {formatDate(block.startDate, "cs")} – {formatDate(block.endDate, "cs")}
                        {block.reason ? ` · ${block.reason}` : ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm admin-danger"
                      onClick={() => void removeBlock(block)}
                    >
                      <Trash2 size={14} /> Smazat
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Rezervace v období</h2>
                <p>Aktivní a čekající rezervace, které se překrývají s obdobím.</p>
              </div>
            </div>
            {loading ? (
              <div className="skeleton" style={{ height: 180 }} />
            ) : !data || data.reservations.length === 0 ? (
              <div className="admin-empty">V tomto období nejsou žádné rezervace.</div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Kód</th>
                      <th>Host</th>
                      <th>Termín</th>
                      <th>Pokojů</th>
                      <th>Stav</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.reservations.map((reservation) => (
                      <tr key={reservation.id}>
                        <td className="mono">{reservation.code}</td>
                        <td>{reservation.guest}</td>
                        <td>
                          {formatDate(reservation.checkIn, "cs")} –{" "}
                          {formatDate(reservation.checkOut, "cs")}
                        </td>
                        <td>{reservation.roomsCount}</td>
                        <td>
                          <StatusBadge status={reservation.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Nová uzávěrka</h2>
              <p>Zablokujte termín mimo prodej.</p>
            </div>
          </div>
          <div className="field">
            <label htmlFor="block-room">Pokoj</label>
            <select
              id="block-room"
              value={form.roomId}
              onChange={(event) => setForm((prev) => ({ ...prev, roomId: event.target.value }))}
            >
              <option value="">Vyberte pokoj</option>
              {data?.rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.nameCs}
                </option>
              ))}
            </select>
          </div>
          <div className="form-grid mt-2">
            <div className="field">
              <label htmlFor="block-start">Od</label>
              <input
                id="block-start"
                type="date"
                min={today}
                value={form.startDate}
                onChange={(event) => setForm((prev) => ({ ...prev, startDate: event.target.value }))}
              />
            </div>
            <div className="field">
              <label htmlFor="block-end">Do</label>
              <input
                id="block-end"
                type="date"
                min={addDaysISO(form.startDate, 1)}
                value={form.endDate}
                onChange={(event) => setForm((prev) => ({ ...prev, endDate: event.target.value }))}
              />
            </div>
          </div>
          <div className="field mt-2">
            <label htmlFor="block-reason">Důvod</label>
            <input
              id="block-reason"
              value={form.reason}
              maxLength={200}
              placeholder="Malování, soukromé využití…"
              onChange={(event) => setForm((prev) => ({ ...prev, reason: event.target.value }))}
            />
          </div>
          {formError ? (
            <p className="form-message form-message-error mt-2" role="alert">
              {formError}
            </p>
          ) : null}
          <button
            type="button"
            className="btn btn-olive btn-block mt-3"
            onClick={() => void createBlock()}
            disabled={saving}
          >
            <Plus size={16} /> {saving ? "Vytvářím…" : "Vytvořit uzávěrku"}
          </button>
          <p className="admin-note">
            Uzávěrka začíná v den „Od“ a končí před dnem „Do“. Nesmí se překrývat s jinou
            uzávěrkou stejného pokoje.
          </p>
        </div>
      </div>
    </>
  );
}
