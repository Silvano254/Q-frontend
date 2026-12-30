import { useEffect, type CSSProperties } from "react";
import { X } from "lucide-react";

const colors = ["#80237E", "#D4AF37", "#EC4899", "#38BDF8", "#22C55E", "#F97316"];
const confetti = Array.from({ length: 64 }, (_, index) => {
  const angle = (index / 64) * Math.PI * 2;
  const distance = 130 + ((index * 37) % 180);

  return {
    id: index,
    color: colors[index % colors.length],
    style: {
      "--confetti-x": `${Math.cos(angle) * distance}px`,
      "--confetti-y": `${Math.sin(angle) * distance}px`,
      "--confetti-rotation": `${(index % 2 ? 1 : -1) * (360 + index * 23)}deg`,
      "--confetti-delay": `${(index % 8) * 18}ms`,
      "--confetti-size": `${6 + (index % 4) * 2}px`,
      "--confetti-color": colors[index % colors.length],
    } as CSSProperties,
  };
});

interface NewYearCelebrationProps {
  onDismiss: () => void;
}

export default function NewYearCelebration({ onDismiss }: NewYearCelebrationProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 5500);
    return () => window.clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="new-year-celebration">
      <div className="new-year-confetti" aria-hidden="true">
        {confetti.map(({ id, style }) => (
          <span className="new-year-confetti-piece" key={id} style={style} />
        ))}
      </div>
      <div className="new-year-message" role="status" aria-live="polite">
        <button
          type="button"
          className="new-year-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss New Year celebration"
        >
          <X size={18} />
        </button>
        <span className="new-year-eyebrow">A fresh start awaits</span>
        <h1>Happy New Year!</h1>
        <p>Wishing you a bright and successful year ahead.</p>
      </div>
    </div>
  );
}
