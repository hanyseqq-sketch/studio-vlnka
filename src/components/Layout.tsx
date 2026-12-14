import { lazy, Suspense } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { useI18n } from "../lib/i18n";
import { useSite } from "../lib/site";

const AmbientBackdrop = lazy(() => import("./AmbientBackdrop"));

export default function Layout() {
  const { t } = useI18n();
  const { settings } = useSite();

  return (
    <>
      <Suspense fallback={null}>
        <AmbientBackdrop />
      </Suspense>
      <Header />
      {settings.bookingMode === "demo" ? (
        <aside className="demo-banner" role="note">
          <p className="eyebrow">{t("demo.bannerTitle")}</p>
          <p>{t("demo.bannerText")}</p>
        </aside>
      ) : null}
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
