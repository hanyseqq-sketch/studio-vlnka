import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * A small CSS-3D salon set. During the pinned scroll the room's panels move
 * through an inverse camera yaw, so the right-hand wall comes into view.
 * The rest of the homepage stays in normal document flow.
 */
export default function ImmersiveSalonScene({ lang }: { lang: "cs" | "en" }) {
  const root = useRef<HTMLElement | null>(null);
  const en = lang === "en";

  useGSAP(() => {
    const section = root.current;
    if (!section) return;

    const media = gsap.matchMedia();
    media.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 769px)",
      },
      (context) => {
        const conditions = context.conditions as { motion?: boolean; desktop?: boolean };
        if (!conditions.motion) return;

        const desktop = Boolean(conditions.desktop);
        const world = section.querySelector<HTMLElement>(".immersive-world");
        const frontCopy = section.querySelector<HTMLElement>(".immersive-copy-front");
        const rightCopy = section.querySelector<HTMLElement>(".immersive-copy-right");
        const cue = section.querySelector<HTMLElement>(".immersive-scroll-cue");
        const progress = section.querySelector<HTMLElement>(".immersive-progress span");
        const stage = section.querySelector<HTMLElement>(".immersive-stage");
        if (!world || !frontCopy || !rightCopy || !cue || !progress || !stage) return;

        gsap.fromTo(
          frontCopy.querySelectorAll(".immersive-enter"),
          { autoAlpha: 0, y: 22 },
          { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, ease: "power3.out", delay: 0.12 },
        );

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            pin: stage,
            start: "top top",
            end: desktop ? "+=220%" : "+=150%",
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          // Rotating the room in view-space is the inverse of a real rightward camera turn.
          .to(world, { rotationY: desktop ? 56 : 38, x: desktop ? -18 : -6, ease: "none" }, 0)
          .to(frontCopy, { autoAlpha: 0, y: -16, ease: "none" }, 0.12)
          .fromTo(rightCopy, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, ease: "none" }, 0.44)
          .to(cue, { autoAlpha: 0, ease: "none" }, 0.1)
          .fromTo(progress, { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", ease: "none" }, 0);
      },
    );

    return () => media.revert();
  }, { scope: root });

  return (
    <section
      className="immersive-scene"
      id="home"
      ref={root}
      aria-label={en ? "A look inside Studio Vlnka" : "Pohled do Studia Vlnka"}
    >
      <div className="immersive-stage">
        <div className="immersive-world" aria-hidden="true">
          <div className="immersive-panel immersive-panel-front">
            <img
              src="/images/studio-interior-gold.webp"
              alt=""
              fetchPriority="high"
              decoding="async"
            />
            <span className="immersive-mirror-mark" />
          </div>
          <div className="immersive-panel immersive-panel-right">
            <img src="/images/studio-styling.webp" alt="" loading="eager" decoding="async" fetchPriority="high" />
          </div>
          <div className="immersive-panel immersive-panel-left">
            <img src="/images/studio-interior.webp" alt="" loading="lazy" decoding="async" />
          </div>
          <div className="immersive-floor" />
          <div className="immersive-light-line immersive-light-line-one" />
          <div className="immersive-light-line immersive-light-line-two" />
        </div>

        <div className="immersive-copy immersive-copy-front">
          <p className="eyebrow immersive-enter">{en ? "Hair studio · Brno" : "Kadeřnické studio · Brno"}</p>
          <h1 className="display immersive-title immersive-enter">
            {en ? <>Beauty begins<br /><i>with you.</i></> : <>Krása začíná<br /><i>u vás.</i></>}
          </h1>
          <p className="immersive-lead immersive-enter">
            {en
              ? "Thoughtful cuts, colour and care. A calm chair, a good coffee, and time to get it right."
              : "Střih, barva a péče s rozmyslem. Klidné křeslo, dobrá káva a dost času, aby výsledek seděl právě vám."}
          </p>
          <div className="immersive-actions immersive-enter">
            <Link className="btn btn-gold" to="/booking">
              {en ? "Book an appointment" : "Objednat termín"}<ArrowRight size={16} />
            </Link>
            <a className="text-link" href="#services">
              {en ? "Explore services" : "Prohlédnout služby"}<ArrowDown size={15} />
            </a>
          </div>
          <p className="immersive-photo-note immersive-enter">
            {en ? "Illustrative salon photography" : "Ilustrační fotografie salonu"}
          </p>
        </div>

        <div className="immersive-copy immersive-copy-right">
          <p className="eyebrow">{en ? "A little time for you" : "Chvilka jen pro vás"}</p>
          <h2 className="display">
            {en ? <>Good hair starts<br /><i>with listening.</i></> : <>Dobrý účes začíná<br /><i>nasloucháním.</i></>}
          </h2>
          <p>
            {en
              ? "Your routine, your references, your questions. We start where you are."
              : "Vaše každodenní rutina, inspirace i otázky. Začínáme u vás."}
          </p>
        </div>

        <div className="immersive-scroll-cue" aria-hidden="true">
          <span>{en ? "Scroll to look around" : "Posuňte se a rozhlédněte se"}</span>
          <i />
        </div>
        <div className="immersive-progress" aria-hidden="true"><span /></div>
      </div>

      <div className="immersive-static-journey">
        <img src="/images/studio-styling.webp" alt={en ? "Illustrative photograph of hair care in a salon" : "Ilustrační fotografie péče o vlasy v salonu"} loading="lazy" />
        <div>
          <p className="eyebrow">{en ? "A little time for you" : "Chvilka jen pro vás"}</p>
          <h2 className="display">{en ? <>Good hair starts<br /><i>with listening.</i></> : <>Dobrý účes začíná<br /><i>nasloucháním.</i></>}</h2>
          <p>{en ? "Your routine, your references, your questions. We start where you are." : "Vaše každodenní rutina, inspirace i otázky. Začínáme u vás."}</p>
        </div>
      </div>
    </section>
  );
}
