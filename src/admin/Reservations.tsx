import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, Download, Eye, RefreshCw, Search, X } from "lucide-react";
import { errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";
import AdminModal from "./AdminModal";
import StatusBadge from "./StatusBadge";
import type { AdminReservation } from "../lib/types";
import { formatDate, formatDateTime, formatEuro } from "../lib/format";

const STATUS_OPTIONS = [
  { value: "", label: "Všechny stavy" },
  { value: "pending", label: "Čeká" },
  { value: "confirmed", label: "Potvrzeno" },
  { value: "cancelled", label: "Zrušeno" },
];

export default function Reservations() {
  const { request } = useAdminAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") ?? "";
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [appliedQuery, setAppliedQuery] = useState(searchParams.get("q") ?? "");
  const [rows, setRows] = useState<AdminReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<AdminReservation | null>(null);
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (appliedQuery) params.set("q", appliedQuery);
    try {
      const data = await request<{ reservations: AdminReservation[] }>(
        `/api/admin/reservations${params.size ? `?${params.toString()}` : ""}`
      );
      setRows(data.reservations);
    } catch (err) {
      setError(errorMessage(err, "Rezervace se nepodařilo načíst."));
    } finally {
      setLoading(false);
    }
  }, [request, status, appliedQuery]);

  useEffect(() => {
    void load();
  }, [load]);

  function applyFilter(nextStatus: string) {
    const params = new URLSearchParams(searchParams);
    if (nextStatus) params.set("status", nextStatus);
    else params.delete("status");
    setSearchParams(params, { replace: true });
  }

  async function changeStatus(reservation: AdminReservation, nextStatus: AdminReservation["status"]) {
    if (nextStatus === "cancelled" && !window.confirm(`Zrušit rezervaci ${reservation.code}?`)) {
      return;
    }
    setActionError("");
    setBusyId(reservation.id);
    try {
      const data = await request<{ reservation: AdminReservation }>(
        `/api/admin/reservations/${reservation.id}`,
        { method: "PATCH", body: { status: nextStatus } }
      );
      setRows((prev) => prev.map((row) => (row.id === data.reservation.id ? data.reservation : row)));
      setSelected((prev) => (prev && prev.id === data.reservation.id ? data.reservation : prev));
    } catch (err) {
      setActionError(errorMessage(err, "Stav se nepodařilo změnit."));
    } finally {
      setBusyId(null);
    }
  }

  const counts = useMemo(() => {
    return {
      total: rows.length,
      revenue: rows
        .filter((row) => row.status === "confirmed")
        .reduce((sum, row) => sum + row.totalCents, 0),
    };
  }, [rows]);

  return (
    <>
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="field">
            <label htmlFor="res-status">Stav</label>
            <select
              id="res-status"
              value={status}
              onChange={(event) => applyFilter(event.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <form
            className="field"
            onSubmit={(event) => {
              event.preventDefault();
              const params = new URLSearchParams(searchParams);
              if (query.trim()) params.set("q", query.trim());
              else params.delete("q");
              setSearchParams(params, { replace: true });
              setAppliedQuery(query.trim());
            }}
          >
            <label htmlFor="res-search">Hledat</label>
            <div className="flex gap-1">
              <input
                id="res-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Kód, e-mail, jméno"
              />
              <button type="submit" className="btn btn-ghost btn-sm" aria-label="Hledat">
                <Search size={15} />
              </button>
            </div>
          </form>
          <div className="spacer" />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()}>
            <RefreshCw size={14} /> Obnovit
          </button>
          <a href="/api/admin/reservations/export.csv" className="btn btn-ghost btn-sm">
            <Download size={14} /> Export CSV
          </a>
        </div>

        <p className="text-small text-muted mb-2">
          {counts.total} rezervací · potvrzený obrat {formatEuro(counts.revenue)} (demo)
        </p>

        {actionError ? (
          <p className="form-message form-message-error mb-2" role="alert">
            {actionError}
          </p>
        ) : null}

        {error ? (
          <p className="form-message form-message-error" role="alert">
            {error}
          </p>
        ) : loading ? (
          <div className="skeleton" style={{ height: 260 }} />
        ) : rows.length === 0 ? (
          <div className="admin-empty">
            Pro tento filtr nejsou žádné rezervace. Zkuste jiný stav nebo vytvořte demo rezervaci
            na veřejném webu.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Kód</th>
                  <th>Host</th>
                  <th>Pokoj</th>
                  <th>Pobyt</th>
                  <th>Hostů</th>
                  <th>Cena</th>
                  <th>Stav</th>
                  <th>Akce</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="mono">{row.code}</td>
                    <td>
                      <span className="cell-strong">
                        {row.firstName} {row.lastName}
                      </span>
                      <span className="cell-muted" style={{ display: "block" }}>
                        {row.email}
                      </span>
                    </td>
                    <td>{row.roomNameCs ?? "—"}</td>
                    <td>
                      {formatDate(row.checkIn, "cs")} – {formatDate(row.checkOut, "cs")}
                      <span className="cell-muted" style={{ display: "block" }}>
                        {row.roomsCount} pokoj(e)
                      </span>
                    </td>
                    <td>
                      {row.adults}
                      {row.children ? ` + ${row.children}` : ""}
                    </td>
                    <td>{formatEuro(row.totalCents)}</td>
                    <td>
                      <StatusBadge status={row.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setSelected(row);
                            setActionError("");
                          }}
                        >
                          <Eye size={14} /> Detail
                        </button>
                        {row.status !== "confirmed" ? (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={busyId === row.id}
                            onClick={() => void changeStatus(row, "confirmed")}
                          >
                            <Check size={14} /> Potvrdit
                          </button>
                        ) : null}
                        {row.status !== "cancelled" ? (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm admin-danger"
                            disabled={busyId === row.id}
                            onClick={() => void changeStatus(row, "cancelled")}
                          >
                            <X size={14} /> Zrušit
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected ? (
        <AdminModal title={`Rezervace ${selected.code}`} onClose={() => setSelected(null)} wide>
          <div className="summary-rows">
            <div className="summary-row">
              <span>Stav</span>
              <StatusBadge status={selected.status} />
            </div>
            <div className="summary-row">
              <span>Host</span>
              <span>
                {selected.firstName} {selected.lastName}
              </span>
            </div>
            <div className="summary-row">
              <span>Kontakt</span>
              <span>
                {selected.email}
                <br />
                {selected.phone}
              </span>
            </div>
            <div className="summary-row">
              <span>Pobyt</span>
              <span>
                {formatDate(selected.checkIn, "cs")} – {formatDate(selected.checkOut, "cs")} ·{" "}
                {selected.breakdown.nights} nocí
              </span>
            </div>
            <div className="summary-row">
              <span>Pokoj</span>
              <span>
                {selected.roomNameCs ?? "—"} × {selected.roomsCount}
              </span>
            </div>
            <div className="summary-row">
              <span>Hostů</span>
              <span>
                {selected.adults} dospělí
                {selected.children ? `, ${selected.children} děti` : ""}
              </span>
            </div>
            <div className="summary-row">
              <span>Vytvořeno</span>
              <span>{formatDateTime(selected.createdAt, "cs")}</span>
            </div>
            {selected.notes ? (
              <div className="summary-row">
                <span>Poznámka hosta</span>
                <span style={{ maxWidth: "34ch" }}>{selected.notes}</span>
              </div>
            ) : null}
          </div>

          <div className="price-lines mt-3">
            {selected.breakdown.lines.map((line) => (
              <div
                key={line.key}
                className={`price-line${line.amountCents < 0 ? " price-line-discount" : ""}`}
              >
                <span>
                  {line.key === "accommodation"
                    ? "Ubytování"
                    : line.key === "cleaning"
                      ? "Úklid"
                      : line.key === "city_tax"
                        ? "Městská daň"
                        : "Sleva za dlouhý pobyt"}
                </span>
                <span>
                  {line.amountCents < 0 ? "− " : ""}
                  {formatEuro(Math.abs(line.amountCents))}
                </span>
              </div>
            ))}
            <div className="price-total">
              <span>Celkem</span>
              <strong>{formatEuro(selected.totalCents)}</strong>
            </div>
          </div>

          {actionError ? (
            <p className="form-message form-message-error mt-2">{actionError}</p>
          ) : null}

          <div className="modal-actions">
            {selected.status !== "confirmed" ? (
              <button
                type="button"
                className="btn btn-olive"
                disabled={busyId === selected.id}
                onClick={() => void changeStatus(selected, "confirmed")}
              >
                <Check size={16} /> Potvrdit rezervaci
              </button>
            ) : null}
            {selected.status !== "cancelled" ? (
              <button
                type="button"
                className="btn btn-ghost admin-danger"
                disabled={busyId === selected.id}
                onClick={() => void changeStatus(selected, "cancelled")}
              >
                <X size={16} /> Zrušit rezervaci
              </button>
            ) : null}
            <button type="button" className="btn btn-ghost" onClick={() => setSelected(null)}>
              Zavřít
            </button>
          </div>
        </AdminModal>
      ) : null}
    </>
  );
}
