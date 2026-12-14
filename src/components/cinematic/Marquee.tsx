interface Props {
  items: string[];
  className?: string;
  ariaLabel?: string;
}

/**
 * Slow editorial marquee. Pure CSS loop, paused entirely on reduced motion.
 */
export default function Marquee({ items, className = "", ariaLabel }: Props) {
  const row = [...items, ...items];
  return (
    <div className={`cinema-marquee ${className}`} aria-label={ariaLabel}>
      <div className="cinema-marquee-track" aria-hidden="true">
        {row.map((item, i) => (
          <span className="cinema-marquee-item" key={`${item}-${i}`}>
            {item}
            <b>✳</b>
          </span>
        ))}
      </div>
    </div>
  );
}
