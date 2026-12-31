import { useEffect, type CSSProperties } from "react";

const fireworkColors = ["#80237E", "#D4AF37", "#38BDF8"];
const fireworks = fireworkColors.map((color, fireworkIndex) => ({
  id: fireworkIndex,
  sparks: Array.from({ length: 18 }, (_, sparkIndex) => {
    const angle = (sparkIndex / 18) * Math.PI * 2;
    const distance = 55 + ((sparkIndex * 17) % 48);

    return {
      id: sparkIndex,
      style: {
        "--spark-x": `${Math.cos(angle) * distance}px`,
        "--spark-y": `${Math.sin(angle) * distance}px`,
        "--spark-angle": `${(angle * 180) / Math.PI}deg`,
        "--spark-length": `${8 + (sparkIndex % 4) * 2}px`,
        "--spark-color": color,
        "--firework-delay": `${fireworkIndex * 700}ms`,
      } as CSSProperties,
    };
  }),
}));

interface NewYearCelebrationProps {
  onDismiss: () => void;
}

export default function NewYearCelebration({ onDismiss }: NewYearCelebrationProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 7000);
    return () => window.clearTimeout(timer);
  }, [onDismiss]);

  const newYear = new Date().getFullYear();

  return (
    <div className="new-year-celebration">
      <div className="new-year-fireworks" aria-hidden="true">
        {fireworks.map(({ id, sparks }) => (
          <div className={`new-year-firework new-year-firework--${id + 1}`} key={id}>
            {sparks.map(({ id: sparkId, style }) => (
              <span className="new-year-firework-spark" key={sparkId} style={style} />
            ))}
          </div>
        ))}
      </div>
      <div className="new-year-message" role="status" aria-live="polite">
        <p>Happy New Year</p>
        <h1>{newYear}</h1>
      </div>
    </div>
  );
}
