import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

import { useI18n } from "../lib/i18n";
import { useScrollReveal } from "../lib/hooks";

export default function Layout() {
  const { t } = useI18n();
  const revealRoot = useScrollReveal<HTMLElement>();
  return (
    <>
      <div className="demo-banner" role="status">
        <div className="container demo-banner-inner">
          <strong>{t("demo.bannerTitle")}</strong>
          <span>{t("demo.bannerText")}</span>
        </div>
      </div>
      <Header />
      <main id="main" ref={revealRoot}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
