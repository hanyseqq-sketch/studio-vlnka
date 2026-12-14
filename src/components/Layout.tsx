import { lazy, Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { useI18n } from "../lib/i18n";
import { useSite } from "../lib/site";
import ScrollReveal from "./ScrollReveal";

const AmbientBackdrop = lazy(() => import("./AmbientBackdrop"));

export default function Layout() {
  const { t } = useI18n();
  const { settings } = useSite();
  const location = useLocation();

  const isHome = location.pathname === "/" || location.pathname === "/services";

  return (
    <>
      <Suspense fallback={null}>
        <AmbientBackdrop />
      </Suspense>
      {!isHome && <Header />}
      {settings.bookingMode === "demo" ? (
        <aside className={`demo-banner${isHome ? " demo-banner-home" : ""}`} role="note">
          <p className="eyebrow">{t("demo.bannerTitle")}</p>
          <p>{t("demo.bannerText")}</p>
        </aside>
      ) : null}
      <ScrollReveal />
      <main
        id="main"
        key={location.pathname}
        className={`page-shell${isHome ? " page-shell-home" : ""}`}
      >
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
