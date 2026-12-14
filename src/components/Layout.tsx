import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { useI18n } from "../lib/i18n";
import { useSite } from "../lib/site";

export default function Layout() {
  const { t } = useI18n();
  const { settings } = useSite();

  return (
    <>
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
