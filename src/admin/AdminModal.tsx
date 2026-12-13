import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { useBodyLock, useFocusTrap } from "../lib/hooks";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}

export default function AdminModal({ title, onClose, children, wide }: Props) {
  useBodyLock(true);
  const ref = useFocusTrap<HTMLDivElement>(true);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`modal${wide ? " modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={ref}
        tabIndex={-1}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Zavřít">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
