interface Props {
  variant?: "arch" | "chair" | "window";
  tone?: "warm" | "deep";
  label?: string;
  caption?: string;
  className?: string;
}

/**
 * Honest "media" placeholder for a project with no licensed photography yet:
 * a crafted architectural light study drawn with gold hairlines, warm light
 * pools and grain. Never pretends to be a photograph.
 */
export default function AtelierPanel({
  variant = "arch",
  tone = "warm",
  label,
  caption,
  className = "",
}: Props) {
  return (
    <figure className={`atelier-panel atelier-${tone} ${className}`}>
      <div className="atelier-light" aria-hidden="true" />
      <svg
        className="atelier-drawing"
        viewBox="0 0 600 420"
        fill="none"
        role="img"
        aria-label={label ?? ""}
      >
        {variant === "arch" && (
          <>
            <path d="M150 400V210a150 150 0 0 1 300 0v190" strokeWidth="1" />
            <path d="M180 400V215a120 120 0 0 1 240 0v185" strokeWidth="0.6" opacity="0.55" />
            <line x1="120" y1="400" x2="480" y2="400" strokeWidth="0.8" />
            <line x1="90" y1="320" x2="510" y2="320" strokeWidth="0.4" opacity="0.4" />
            <circle cx="300" cy="200" r="4" strokeWidth="0.8" />
          </>
        )}
        {variant === "chair" && (
          <>
            <path d="M200 400v-150a60 60 0 0 1 60-60h80a60 60 0 0 1 60 60v150" strokeWidth="1" />
            <path d="M260 190h80M300 190v70M230 260h140" strokeWidth="0.6" opacity="0.6" />
            <path d="M230 400v-40M370 400v-40" strokeWidth="0.8" />
            <line x1="150" y1="400" x2="450" y2="400" strokeWidth="0.8" />
            <line x1="300" y1="120" x2="300" y2="160" strokeWidth="0.5" opacity="0.5" />
          </>
        )}
        {variant === "window" && (
          <>
            {[0, 1, 2, 3].map((i) => (
              <line
                key={i}
                x1={170 + i * 70}
                y1="110"
                x2={170 + i * 70}
                y2="400"
                strokeWidth="0.6"
                opacity={0.8 - i * 0.15}
              />
            ))}
            <line x1="140" y1="400" x2="460" y2="400" strokeWidth="0.8" />
            <line x1="140" y1="110" x2="460" y2="110" strokeWidth="0.6" opacity="0.5" />
            <line x1="140" y1="255" x2="460" y2="255" strokeWidth="0.4" opacity="0.35" />
          </>
        )}
      </svg>
      {label ? <span className="atelier-label">{label}</span> : null}
      {caption ? <figcaption className="atelier-caption">{caption}</figcaption> : null}
    </figure>
  );
}
