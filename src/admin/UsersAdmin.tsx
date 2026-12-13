import { useCallback, useEffect, useState } from "react";
import { KeyRound, Plus, RefreshCw, Save, UserCog, Users } from "lucide-react";
import { ApiError, errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";
import AdminModal from "./AdminModal";
import type { AdminUser } from "../lib/types";
import { formatDate } from "../lib/format";

interface UserRow extends AdminUser {
  active: boolean;
  createdAt: string;
}

interface NewUserForm {
  name: string;
  email: string;
  password: string;
  role: "admin" | "manager";
}

export default function UsersAdmin() {
  const { request, user: me } = useAdminAuth();
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [creating, setCreating] = useState<NewUserForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await request<{ users: UserRow[] }>("/api/admin/users");
      setRows(data.users);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setError("Uživatele může spravovat pouze role admin.");
      } else {
        setError(errorMessage(err, "Uživatele se nepodařilo načíst."));
      }
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    void load();
  }, [load]);

  async function createUser() {
    if (!creating) return;
    setSaving(true);
    setFormError("");
    try {
      await request("/api/admin/users", {
        method: "POST",
        body: {
          name: creating.name.trim(),
          email: creating.email.trim(),
          password: creating.password,
          role: creating.role,
        },
      });
      setCreating(null);
      setNotice("Uživatel byl vytvořen.");
      await load();
    } catch (err) {
      setFormError(errorMessage(err, "Uživatele se nepodařilo vytvořit."));
    } finally {
      setSaving(false);
    }
  }

  async function patchUser(row: UserRow, body: Record<string, unknown>, success: string) {
    setBusyId(row.id);
    setError("");
    setNotice("");
    try {
      await request(`/api/admin/users/${row.id}`, { method: "PATCH", body });
      setNotice(success);
      await load();
    } catch (err) {
      setError(errorMessage(err, "Změnu se nepodařilo uložit."));
    } finally {
      setBusyId(null);
    }
  }

  async function resetPassword(row: UserRow) {
    const password = window.prompt(
      `Nové heslo pro ${row.name} (alespoň 10 znaků). Uživatel bude odhlášen.`
    );
    if (!password) return;
    if (password.length < 10) {
      setError("Heslo musí mít alespoň 10 znaků.");
      return;
    }
    await patchUser(row, { password }, `Heslo pro ${row.name} bylo změněno.`);
  }

  return (
    <div className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Uživatelé administrace</h2>
          <p>Role admin může spravovat uživatele a nastavení. Manager spravuje provoz.</p>
        </div>
        <div className="flex gap-1">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()}>
            <RefreshCw size={14} /> Obnovit
          </button>
          <button
            type="button"
            className="btn btn-olive btn-sm"
            onClick={() => {
              setCreating({ name: "", email: "", password: "", role: "manager" });
              setFormError("");
            }}
          >
            <Plus size={14} /> Nový uživatel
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
        <div className="admin-empty">
          <Users size={22} style={{ marginBottom: 8 }} />
          <div>Zatím žádní uživatelé.</div>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Uživatel</th>
                <th>Role</th>
                <th>Stav</th>
                <th>Vytvořen</th>
                <th>Akce</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isMe = me?.id === row.id;
                return (
                  <tr key={row.id}>
                    <td>
                      <span className="cell-strong">
                        {row.name}
                        {isMe ? (
                          <span className="admin-badge-role" style={{ marginLeft: 8 }}>
                            vy
                          </span>
                        ) : null}
                      </span>
                      <span className="cell-muted" style={{ display: "block" }}>
                        {row.email}
                      </span>
                    </td>
                    <td>
                      <select
                        value={row.role}
                        disabled={busyId === row.id || isMe}
                        onChange={(event) =>
                          void patchUser(
                            row,
                            { role: event.target.value },
                            `Role pro ${row.name} byla změněna.`
                          )
                        }
                        aria-label={`Role pro ${row.name}`}
                      >
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                      </select>
                    </td>
                    <td>
                      <span className={`badge ${row.active ? "badge-success" : "badge-muted"}`}>
                        {row.active ? "Aktivní" : "Vypnutý"}
                      </span>
                    </td>
                    <td>{formatDate(row.createdAt, "cs")}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={busyId === row.id || isMe}
                          onClick={() =>
                            void patchUser(
                              row,
                              { active: !row.active },
                              row.active
                                ? `${row.name} byl deaktivován.`
                                : `${row.name} byl aktivován.`
                            )
                          }
                        >
                          <UserCog size={14} /> {row.active ? "Deaktivovat" : "Aktivovat"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={busyId === row.id}
                          onClick={() => void resetPassword(row)}
                        >
                          <KeyRound size={14} /> Heslo
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="admin-note">
        Vlastní účet nelze deaktivovat ani si odebrat práva admina. Poslední aktivní admin zůstává
        vždy zachován. Demo účty jsou uložené s hashovaným heslem.
      </p>

      {creating ? (
        <AdminModal title="Nový uživatel" onClose={() => setCreating(null)}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="user-name">Jméno *</label>
              <input
                id="user-name"
                value={creating.name}
                onChange={(event) =>
                  setCreating((prev) => (prev ? { ...prev, name: event.target.value } : prev))
                }
              />
            </div>
            <div className="field">
              <label htmlFor="user-role">Role *</label>
              <select
                id="user-role"
                value={creating.role}
                onChange={(event) =>
                  setCreating((prev) =>
                    prev ? { ...prev, role: event.target.value as NewUserForm["role"] } : prev
                  )
                }
              >
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="field field-full">
              <label htmlFor="user-email">E-mail *</label>
              <input
                id="user-email"
                type="email"
                autoComplete="off"
                value={creating.email}
                onChange={(event) =>
                  setCreating((prev) => (prev ? { ...prev, email: event.target.value } : prev))
                }
              />
            </div>
            <div className="field field-full">
              <label htmlFor="user-password">Heslo *</label>
              <input
                id="user-password"
                type="password"
                autoComplete="new-password"
                value={creating.password}
                onChange={(event) =>
                  setCreating((prev) => (prev ? { ...prev, password: event.target.value } : prev))
                }
              />
              <span className="field-hint">Alespoň 10 znaků. Předejte ho uživateli bezpečně.</span>
            </div>
          </div>

          {formError ? (
            <p className="form-message form-message-error mt-2" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setCreating(null)}>
              Zrušit
            </button>
            <button
              type="button"
              className="btn btn-olive"
              onClick={() => void createUser()}
              disabled={saving}
            >
              <Save size={16} /> {saving ? "Vytvářím…" : "Vytvořit uživatele"}
            </button>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}
