import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

const SELECTOR = [
  ".salon-intro .container > *",
  ".salon-ritual .ritual-heading",
  ".salon-ritual .ritual-step",
  ".section-head",
  ".salon-service-list .service-row",
  ".salon-quote .quote-inner",
  ".salon-team-editorial > *",
  ".salon-team-list .stylist-row",
  ".book-cta-inner > *",
  ".look-card",
  ".look-note",
  ".page-hero .container > *",
  ".contact-grid > *",
  ".booking-heading > *",
  ".booking-form-section",
  ".footer-top > *",
].join(",");

/**
 * Adds a calm staggered reveal to content below the fold.
 * Uses IntersectionObserver so it works in every browser, and does
 * nothing when reduced motion is requested.
 */
export default function ScrollReveal() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
    const belowFold = nodes.filter((node) => node.getBoundingClientRect().top > window.innerHeight * 0.85);
    if (!belowFold.length) return;

    belowFold.forEach((node, index) => {
      node.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
      node.classList.add("reveal-target");
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    belowFold.forEach((node) => observer.observe(node));

    // Never leave content hidden if the observer cannot fire.
    const safety = window.setTimeout(() => {
      belowFold.forEach((node) => node.classList.add("is-revealed"));
    }, 8000);

    return () => {
      window.clearTimeout(safety);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
