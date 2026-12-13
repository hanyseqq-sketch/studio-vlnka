import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useBodyLock, useFocusTrap } from "../lib/hooks";

export interface LightboxImage {
  src: string;
  caption: string;
  alt: string;
}

interface Props {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

export default function Lightbox({ images, index, onClose, onIndexChange }: Props) {
  const [current, setCurrent] = useState(index);
  useBodyLock(true);
  const ref = useFocusTrap<HTMLDivElement>(true);

  const go = useCallback(
    (delta: number) => {
      const next = (current + delta + images.length) % images.length;
      setCurrent(next);
      onIndexChange(next);
    },
    [current, images.length, onIndexChange]
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const image = images[current];
  if (!image) return null;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={image.caption}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="lightbox-figure" ref={ref} tabIndex={-1}>
        <img src={image.src} alt={image.alt} />
        <div className="lightbox-caption">
          <span>{image.caption}</span>
          <span>
            {current + 1} / {images.length}
          </span>
        </div>
      </div>
      <button type="button" className="lightbox-close" onClick={onClose} aria-label="Zavřít">
        <X size={20} />
      </button>
      {images.length > 1 ? (
        <>
          <button
            type="button"
            className="lightbox-prev"
            onClick={() => go(-1)}
            aria-label="Předchozí"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="lightbox-next"
            onClick={() => go(1)}
            aria-label="Další"
          >
            <ChevronRight size={22} />
          </button>
        </>
      ) : null}
    </div>
  );
}
