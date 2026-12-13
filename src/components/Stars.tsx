import { Star } from "lucide-react";

export default function Stars({
  rating,
  size = 14,
  label,
}: {
  rating: number;
  size?: number;
  label?: string;
}) {
  return (
    <span
      className="stars"
      role="img"
      aria-label={label ?? `${rating} / 5`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={size}
          strokeWidth={1.5}
          fill={value <= Math.round(rating) ? "currentColor" : "none"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
