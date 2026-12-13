import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarCheck, Inbox, TrendingUp, Users } from "lucide-react";
import { errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";
import type { AdminStats } from "../lib/types";
import { formatDate, formatEuro, formatMonth } from "../lib/format";
import StatusBadge from "./StatusBadge";

export default function Dashboard() {
  const { request } = useAdminAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    request<AdminStats>("/api/admin/stats")
      .then((data) => {
        if (alive) setStats(data);
      })
      .catch((err) => {
        if (alive) setError(errorMessage(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [request]);

  if (loading) {
    return (
      <>
        <div className="admin-grid">
          {[1, 2, 3, 4].map((key) => (
            <div className="skeleton" key={key} style={{ height: 108 }} />
          ))}
        </div>
        <div className="skeleton" style={{ height: 300 }} />
      </>
    );
  }

  if (error || !stats) {
    return (
      <div className="admin-card">
        <p className="form-message form-message-error">{error || "Data se nepodařilo načíst."}</p>
      </div>
    );
  }

  const maxMonth = Math.max(1, ...stats.monthly.map((item) => item.count));

  return (
    <>
      <div className="admin-grid">
        <div className="stat-card">
          <span>Rezervace celkem</span>
          <strong>{stats.totals.total}</strong>
          <small>{stats.totals.upcoming} nadcházejících</small>
        </div>
        <div className="stat-card">
          <span>Čeká na potvrzení</span>
          <strong>{stats.totals.pending}</strong>
          <small>
            <Link to="/admin/reservations?status=pending">Vyřídit</Link>
          </small>
        </div>
        <div className="stat-card">
          <span>Potvrzený obrat</span>
          <strong>{formatEuro(stats.totals.revenueCents)}</strong>
          <small>{stats.totals.confirmed} potvrzených pobytů</small>
        </div>
        <div className="stat-card">
          <span>Obsazenost 30 dní</span>
          <strong>{stats.occupancy30d} %</strong>
          <small>podle aktivních rezervací</small>
        </div>
      </div>

      <div className="form-message form-message-info mb-3">
        <TrendingUp size={16} />
        <span>
          Demo režim: čísla vycházejí z ukázkových dat. Žádná platba v systému neproběhla a obrat
          není skutečný příjem.
        </span>
      </div>

      <div className="admin-cols">
        <div className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>Poslední rezervace</h2>
              <p>Nové záznamy z rezervačního formuláře.</p>
            </div>
            <Link to="/admin/reservations" className="text-link">
              Všechny <ArrowUpRight size={14} />
            </Link>
          </div>

          {stats.recent.length === 0 ? (
            <div className="admin-empty">
              Zatím žádné rezervace. Vytvořte demo rezervaci na veřejném webu.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Kód</th>
                    <th>Host</th>
                    <th>Pobyt</th>
                    <th>Cena</th>
                    <th>Stav</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent.map((reservation) => (
                    <tr key={reservation.id}>
                      <td className="mono">{reservation.code}</td>
                      <td>
                        <span className="cell-strong">
                          {reservation.firstName} {reservation.lastName}
                        </span>
                        <span className="cell-muted" style={{ display: "block" }}>
                          {reservation.roomNameCs ?? "—"}
                        </span>
                      </td>
                      <td>
                        {formatDate(reservation.checkIn, "cs")}
                        <span className="cell-muted" style={{ display: "block" }}>
                          {reservation.checkOut}
                        </span>
                      </td>
                      <td>{formatEuro(reservation.totalCents)}</td>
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

        <div>
          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Rezervace po měsících</h2>
                <p>Podle data vytvoření.</p>
              </div>
              <CalendarCheck size={18} />
            </div>
            {stats.monthly.length === 0 ? (
              <div className="admin-empty">Zatím žádná data.</div>
            ) : (
              <div className="month-bars">
                {stats.monthly.map((item) => (
                  <div className="month-bar-row" key={item.month}>
                    <span>{formatMonth(item.month, "cs")}</span>
                    <span className="month-bar-track">
                      <span
                        className="month-bar-fill"
                        style={{ width: `${Math.max(4, (item.count / maxMonth) * 100)}%` }}
                      />
                    </span>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="admin-card">
            <div className="admin-card-head">
              <div>
                <h2>Rychlé odkazy</h2>
              </div>
            </div>
            <div className="availability-list">
              <Link to="/admin/messages" className="availability-row" style={{ textDecoration: "none" }}>
                <div>
                  <strong>
                    <Inbox size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                    Nepřečtené zprávy
                  </strong>
                  <span>Kontaktní formulář</span>
                </div>
                <span className="badge badge-terracotta">{stats.totals.unreadMessages}</span>
              </Link>
              <Link to="/admin/rooms" className="availability-row" style={{ textDecoration: "none" }}>
                <div>
                  <strong>
                    <Users size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                    Pokoje a kapacity
                  </strong>
                  <span>Upravit ceny a jednotky</span>
                </div>
                <ArrowUpRight size={16} />
              </Link>
              <Link to="/admin/availability" className="availability-row" style={{ textDecoration: "none" }}>
                <div>
                  <strong>Uzávěrky</strong>
                  <span>Blokovat termíny mimo prodej</span>
                </div>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
