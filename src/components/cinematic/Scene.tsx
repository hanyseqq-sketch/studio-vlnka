import { useRef, type ReactNode } from "react";
import { gsap, useScene } from "../../lib/cinematic";

interface Props {
  children: ReactNode;
  className?: string;
  /** How long the pinned scene lasts, e.g. "+=140%" */
  length?: string;
}

/**
 * A pinned, scroll-scrubbed scene. The content stays fixed while the user
 * scrolls through it, like a shot held on screen in a film.
 * With reduced motion the pinning is skipped entirely and content flows normally.
 */
export default function Scene({ children, className = "", length = "+=130%" }: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useScene(ref, (scope) => {
    gsap.to(scope, {
      scrollTrigger: {
        trigger: scope,
        start: "top top",
        end: length,
        pin: true,
        pinSpacing: true,
        scrub: 1,
        anticipatePin: 1,
      },
    });
  });

  return (
    <section ref={ref} className={`scene ${className}`}>
      {children}
    </section>
  );
}
