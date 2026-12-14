import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

/**
 * Fixed, decorative atmosphere behind the page.
 * Scroll progress moves two large warm light pools; on pointer devices a
 * third, softer pool follows the cursor. Transform/opacity only, so it stays
 * on the compositor, and it goes static when reduced motion is requested.
 */
export default function AmbientBackdrop() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 55,
    damping: 22,
    mass: 0.6,
    restDelta: 0.0005,
  });

  const goldX = useTransform(progress, [0, 0.35, 0.7, 1], ["-12%", "34%", "-24%", "18%"]);
  const goldY = useTransform(progress, [0, 0.4, 0.75, 1], ["-8%", "26%", "58%", "92%"]);
  const goldOpacity = useTransform(progress, [0, 0.25, 0.55, 0.8, 1], [0.7, 1, 0.55, 0.9, 0.6]);
  const goldScale = useTransform(progress, [0, 0.5, 1], [1, 1.18, 0.95]);

  const umberX = useTransform(progress, [0, 0.5, 1], ["22%", "-26%", "30%"]);
  const umberY = useTransform(progress, [0, 0.6, 1], ["10%", "42%", "-6%"]);
  const umberOpacity = useTransform(progress, [0, 0.35, 0.7, 1], [0.45, 0.85, 0.5, 0.8]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 22, mass: 0.5 });
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 22, mass: 0.5 });

  useEffect(() => {
    if (reduceMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointerX, pointerY, reduceMotion]);

  return (
    <div className="ambient" aria-hidden="true">
      <motion.div
        className="ambient-glow ambient-glow-gold"
        style={reduceMotion ? undefined : { x: goldX, y: goldY, opacity: goldOpacity, scale: goldScale }}
      />
      <motion.div
        className="ambient-glow ambient-glow-umber"
        style={reduceMotion ? undefined : { x: umberX, y: umberY, opacity: umberOpacity }}
      />
      <motion.div
        className="ambient-pointer"
        style={reduceMotion ? undefined : { x: smoothX, y: smoothY }}
      />
    </div>
  );
}
