import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP scroll layer for the home page: the hero recedes as it leaves,
 * section headings drift slowly and the quote gets a gentle parallax.
 * Everything is skipped when the user asks for reduced motion.
 */
export default function CinematicScroll() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const hero = document.querySelector<HTMLElement>(".salon-hero");
      if (hero) {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          })
          .to(".salon-hero-inner", { yPercent: -14, opacity: 0.3, ease: "none" }, 0)
          .to(".hero-side-note", { opacity: 0, ease: "none" }, 0);
      }

      gsap.utils.toArray<HTMLElement>(".section-head").forEach((head) => {
        gsap.fromTo(
          head,
          { y: 24 },
          {
            y: -24,
            ease: "none",
            scrollTrigger: {
              trigger: head,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>(".service-art, .look-art").forEach((frame) => {
        if (!frame.querySelector("img")) return;
        gsap.fromTo(
          frame,
          { clipPath: "inset(0 0 100% 0)" },
          {
            clipPath: "inset(0 0 0% 0)",
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top 92%",
              end: "top 58%",
              scrub: true,
            },
          },
        );
      });

      const quote = document.querySelector<HTMLElement>(".salon-quote .quote-inner");
      if (quote) {
        gsap.fromTo(
          quote,
          { y: 28 },
          {
            y: -28,
            ease: "none",
            scrollTrigger: {
              trigger: ".salon-quote",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
    });

    return () => mm.revert();
  }, []);

  return null;
}
