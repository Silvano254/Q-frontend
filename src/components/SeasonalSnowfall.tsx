import { useEffect, useState } from "react";
import { isChristmasSeason } from "../utils/seasonal";

const flakes = ["one", "two", "three", "four", "five", "six", "seven", "eight"];

export default function SeasonalSnowfall() {
  const [isVisible, setIsVisible] = useState(() => isChristmasSeason(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => setIsVisible(isChristmasSeason(new Date())), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="seasonal-snowfall-layer" aria-hidden="true">
      {flakes.map((flake) => (
        <span className={`seasonal-snowfall-piece seasonal-snowfall-piece--${flake}`} key={flake}>
          <svg viewBox="0 0 76 76" fill="none">
            <g stroke="#6F9DB6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {[0, 60, 120, 180, 240, 300].map((angle) => (
                <g key={angle} transform={`rotate(${angle} 38 38)`}>
                  <path d="M38 38V8 M38 17l-5 5 M38 17l5 5 M38 25l-5 5 M38 25l5 5" />
                </g>
              ))}
            </g>
            <path d="m38 32 5 3v6l-5 3-5-3v-6l5-3Z" fill="#EAF5F8" stroke="#6F9DB6" strokeWidth="1.6" />
          </svg>
        </span>
      ))}
    </div>
  );
}
