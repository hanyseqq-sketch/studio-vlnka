import { useRef, type ReactNode } from "react";
import { gsap, useScene } from "../../lib/cinematic";

interface Props {
  eyebrow: string;
  /** Headline lines; a line wrapped in *asterisks* is rendered in italic gold. */
  lines: string[];
  lead: string;
  children?: ReactNode;
  sideNote: string;
  bottomNote: string;
  scrollLabel: string;
}

/**
 * Full-viewport opening scene: typographic film set built from light pools,
 * gold hairlines and masked line reveals. Parallax on scroll.
 */
export default function CinematicHero({
  eyebrow,
  lines,
  lead,
  children,
  sideNote,
  bottomNote,
  scrollLabel,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useScene(ref, (scope) => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.fromTo(
      scope.querySelectorAll(".hero-line-inner"),
      { yPercent: 115, rotate: 2 },
      { yPercent: 0, rotate: 0, duration: 1.4, stagger: 0.12 },
      0.15
    )
      .fromTo(
        scope.querySelectorAll(".hero-fade"),
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 },
        0.7
      )
      .fromTo(
        scope.querySelector(".hero-rule"),
        { scaleX: 0 },
        { scaleX: 1, duration: 1.6 },
        0.4
      );

    gsap.to(scope.querySelector(".hero-content"), {
      yPercent: -18,
      autoAlpha: 0.25,
      ease: "none",
      scrollTrigger: { trigger: scope, start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(scope.querySelector(".hero-light"), {
      yPercent: 18,
      scale: 1.15,
      ease: "none",
      scrollTrigger: { trigger: scope, start: "top top", end: "bottom top", scrub: true },
    });
  });

  return (
    <section ref={ref} className="cinematic-hero" aria-label={eyebrow}>
      <div className="hero-light" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />
      <span className="hero-side-note" aria-hidden="true">
        {sideNote}
      </span>

      <div className="container hero-content">
        <p className="eyebrow hero-fade">{eyebrow}</p>
        <h1 className="hero-display">
          {lines.map((line, i) => (
            <span className="hero-line" key={i}>
              <span className="hero-line-inner">
                {formatLine(line)}
              </span>
            </span>
          ))}
        </h1>
        <hr className="hero-rule" aria-hidden="true" />
        <p className="hero-lead hero-fade">{lead}</p>
        <div className="hero-actions hero-fade">{children}</div>
      </div>

      <div className="container hero-bottom hero-fade">
        <span>{bottomNote}</span>
        <span className="hero-scroll-cue" aria-hidden="true">
          {scrollLabel}
          <i />
        </span>
      </div>
    </section>
  );
}

function formatLine(line: string): ReactNode {
  const parts = line.split("*");
  if (parts.length === 1) return line;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <em className="hero-italic" key={i}>
        {part}
      </em>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}
