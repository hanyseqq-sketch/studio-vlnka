import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

import { useScrollReveal } from "../lib/hooks";

export default function Layout() {
  const revealRoot = useScrollReveal<HTMLElement>();
  return (
    <>
      <Header />
      <main id="main" ref={revealRoot}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
