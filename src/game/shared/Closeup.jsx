import { X } from "lucide-react";
import { Fit } from "./Stage.jsx";

export default function Closeup({ title, onClose, children, w, h, className = "" }) {
  return (
    <div className={`closeup ${className}`} role="dialog" aria-modal="true" aria-label={title}>
      <header>
        <span>{title}</span>
        {onClose && <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>}
      </header>
      <Fit w={w} h={h}>{children}</Fit>
    </div>
  );
}
