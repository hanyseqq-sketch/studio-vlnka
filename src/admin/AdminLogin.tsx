import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { ApiError, errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";

export default function AdminLogin() {
  const { user, loading, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.body.classList.add("admin-body");
    document.title = "Přihlášení — Primavera Hostel admin";
    return () => document.body.classList.remove("admin-body");
  }, []);

  if (!loading && user) {
    return <Navigate to="/admin" replace />;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      const from =
        (location.state as { from?: string } | null)?.from &&
        (location.state as { from?: string } | null)?.from !== "/admin/login"
          ? (location.state as { from?: string }).from
          : "/admin";
      navigate(from!, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Nesprávný e-mail nebo heslo.");
      } else if (err instanceof ApiError && err.status === 429) {
        setError("Příliš mnoho pokusů. Zkuste to prosím za chvíli.");
      } else {
        setError(errorMessage(err, "Přihlášení se nezdařilo."));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-login">
      <aside className="admin-login-aside">
        <Link to="/" className="brand" style={{ textDecoration: "none" }}>
          <span className="brand-name">Primavera Hostel</span>
          <span className="brand-sub" style={{ color: "rgba(248,243,233,.5)" }}>
            Barcelona · Eixample
          </span>
        </Link>
        <div>
          <blockquote>„Dům se vede lépe, když má člověk přehled.“</blockquote>
          <p className="text-small" style={{ color: "rgba(248,243,233,.55)", marginTop: 18 }}>
            Ukázková administrace pro rezervace, ceny, dostupnost a obsah webu.
          </p>
          <Link to="/" className="admin-login-back">
            <ArrowLeft size={14} /> Zpět na web
          </Link>
        </div>
        <p className="text-small" style={{ color: "rgba(248,243,233,.4)" }}>
          Demo projekt. Data nejsou skutečná.
        </p>
      </aside>

      <main className="admin-login-main">
        <form className="admin-login-form" onSubmit={onSubmit} noValidate>
          <span className="eyebrow">
            <ShieldCheck size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
            Zabezpečená část
          </span>
          <h1 className="mt-1">Přihlášení</h1>
          <p>Přístup do administrace Primavera Hostel.</p>

          <div className="field">
            <label htmlFor="admin-email">E-mail</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="field mt-2">
            <label htmlFor="admin-password">Heslo</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error ? (
            <p className="form-message form-message-error mt-2" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="btn btn-olive btn-block mt-3" disabled={submitting}>
            <LockKeyhole size={16} /> {submitting ? "Přihlašuji…" : "Přihlásit se"}
          </button>

          <p className="text-small text-muted mt-3" style={{ marginBottom: 0 }}>
            Přístup je určen pouze oprávněnému správci. Přihlašovací údaje nastavuje provozovatel
            mimo tento web.
          </p>
        </form>
      </main>
    </div>
  );
}
