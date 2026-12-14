import { useRef } from "react";
import { gsap, useScene } from "../../lib/cinematic";

interface Props {
  /** Text to reveal. Words are revealed line by line with a mask. */
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  /** Delay in seconds before the reveal starts. */
  delay?: number;
  /** Reveal immediately on mount instead of waiting for scroll. */
  immediate?: boolean;
}

/**
 * Word-by-word masked text reveal, like a film title card.
 * Renders static text when reduced motion is preferred.
 */
export default function SplitLines({
  text,
  as: Tag = "h2",
  className = "",
  delay = 0,
  immediate = false,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const words = text.split(" ");

  useScene(ref, (scope) => {
    const items = scope.querySelectorAll<HTMLElement>(".split-word-inner");
    if (!items.length) return;
    gsap.set(items, { yPercent: 120, opacity: 0 });
    gsap.to(items, {
      yPercent: 0,
      opacity: 1,
      duration: 1.1,
      ease: "expo.out",
      stagger: 0.045,
      delay,
      scrollTrigger: immediate
        ? undefined
        : { trigger: scope, start: "top 82%", once: true },
    });
  });

  return (
    <Tag ref={ref as never} className={`split-lines ${className}`}>
      {words.map((word, i) => (
        <span className="split-word" key={`${word}-${i}`}>
          <span className="split-word-inner">
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}
