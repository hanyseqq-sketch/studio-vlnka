import { cn } from "@/lib/utils";
import { Children, ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main className="main">
      <header className="site-header" aria-label="Main header">
        <div className="header-inner">
          <a href="/" className="brand">
            <span className="brand-name">Studio Vlnka</span>
            <span className="brand-sub">Premium Barber Shop</span>
          </a>

          <nav className="nav-main" aria-label="Main navigation">
            <a href="#services" className="nav-link">Services</a>
            <a href="#team" className="nav-link">Team</a>
            <a href="#booking" className="nav-link">Booking</a>
          </nav>

          <div className="header-actions">
            <button className="switcher" aria-label="Switch language">
              <button aria-pressed={false}>CS</button>
              <button aria-pressed={true}>EN</button>
            </button>
          </div>
        </div>
      </header>

      <div className="container">{children}</div>
    </main>
  );
}