import { useEffect } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import {
  BedDouble,
  CalendarCheck,
  CalendarOff,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  SlidersHorizontal,
  Star,
  Users,
} from "lucide-react";
import { useAdminAuth } from "./AdminAuth";

const NAV = [
  { to: "/admin", label: "Přehled", Icon: LayoutDashboard, end: true },
  { to: "/admin/reservations", label: "Rezervace", Icon: CalendarCheck },
  { to: "/admin/rooms", label: "Pokoje", Icon: BedDouble },
  { to: "/admin/availability", label: "Dostupnost", Icon: CalendarOff },
  { to: "/admin/content", label: "Obsah webu", Icon: FileText },
  { to: "/admin/reviews", label: "Recenze", Icon: Star },
  { to: "/admin/messages", label: "Zprávy", Icon: Inbox },
  { to: "/admin/settings", label: "Nastavení", Icon: SlidersHorizontal },
];

const META: Record<string, { title: string; text: string }> = {
  "/admin": { title: "Přehled", text: "Souhrn rezervací, obsazenosti a posledních aktivit." },
  "/admin/reservations": {
    title: "Rezervace",
    text: "Prohlížejte, filtrujte a měňte stav ukázkových rezervací.",
  },
  "/admin/rooms": { title: "Pokoje", text: "Ceny, kapacity, vybavení a dostupné jednotky." },
  "/admin/availability": {
    title: "Dostupnost",
    text: "Uzávěrky pokojů a přehled rezervací v období.",
  },
  "/admin/content": { title: "Obsah webu", text: "Texty na úvodní stránce v češtině a angličtině." },
  "/admin/reviews": { title: "Recenze", text: "Ukázkové recenze zobrazené na webu." },
  "/admin/messages": { title: "Zprávy", text: "Zprávy z kontaktního formuláře." },
  "/admin/settings": {
    title: "Nastavení",
    text: "Ceny, kontaktní údaje a zabezpečení účtu.",
  },
  "/admin/users": { title: "Uživatelé", text: "Přístupy do administrace a role." },
};

export default function AdminLayout() {
  const { user, loading, logout } = useAdminAuth();
  const location = useLocation();

  useEffect(() => {
    document.body.classList.add("admin-body");
    return () => document.body.classList.remove("admin-body");
  }, []);

  const meta = META[location.pathname] ?? { title: "Administrace", text: "" };

  useEffect(() => {
    document.title = `${meta.title} — Primavera Hostel admin`;
  }, [meta.title]);

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 40, maxWidth: 280 }} />
        <div className="skeleton mt-3" style={{ height: 320 }} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  const nav = user.role === "admin" ? [...NAV, { to: "/admin/users", label: "Uživatelé", Icon: Users }] : NAV;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div>
            <span className="brand-name">Primavera Hostel</span>
            <span className="brand-sub">Administrace · demo</span>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Administrace">
          <span className="admin-nav-label">Provoz</span>
          {nav.slice(0, 8).map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "is-active" : "")}>
              <item.Icon size={16} />
              {item.label}
            </NavLink>
          ))}
          {nav.length > 8 ? (
            <>
              <span className="admin-nav-label">Účet</span>
              {nav.slice(8).map((item) => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? "is-active" : "")}>
                  <item.Icon size={16} />
                  {item.label}
                </NavLink>
              ))}
            </>
          ) : null}
        </nav>

        <div className="admin-user">
          <strong>{user.name}</strong>
          <span>
            {user.email} · {user.role === "admin" ? "admin" : "manager"}
          </span>
          <button type="button" className="btn btn-sm" onClick={() => void logout()}>
            <LogOut size={14} /> Odhlásit se
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{meta.title}</h1>
            <p>{meta.text}</p>
          </div>
          <div className="admin-topbar-actions">
            <span className="admin-who">
              <span className="admin-badge-role">{user.role === "admin" ? "Admin" : "Manager"}</span>
              <span className="text-small text-muted">{user.name}</span>
            </span>
            <Link to="/" className="btn btn-ghost btn-sm" target="_blank" rel="noreferrer">
              Otevřít web
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void logout()}>
              <LogOut size={14} /> Odhlásit
            </button>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
