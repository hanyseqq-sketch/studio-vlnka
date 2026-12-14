import { useRef, type ReactNode } from "react";
import { gsap, useScene } from "../../lib/cinematic";

interface Props {
  children: ReactNode;
  className?: string;
  /** Stagger delay between direct children, in seconds. */
  stagger?: number;
}

/**
 * Staggered entrance for a group of children (cards, rows, captions).
 * Uses a soft film-like rise + fade, and does nothing on reduced motion.
 */
export default function RevealGroup({ children, className = "", stagger = 0.09 }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useScene(ref, (scope) => {
    const items = Array.from(scope.children) as HTMLElement[];
    if (!items.length) return;
    gsap.set(items, { autoAlpha: 0, y: 36 });
    gsap.to(items, {
      autoAlpha: 1,
      y: 0,
      duration: 1.05,
      ease: "power3.out",
      stagger,
      scrollTrigger: { trigger: scope, start: "top 85%", once: true },
    });
  });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
