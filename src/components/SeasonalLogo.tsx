import { useEffect, useState } from "react";

interface SeasonalLogoProps {
  alt: string;
  className: string;
  imageClassName?: string;
}

function isChristmasSeason(date: Date) {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 1) || (month === 0 && day <= 6);
}

export default function SeasonalLogo({ alt, className, imageClassName = "" }: SeasonalLogoProps) {
  const [showSantaHat, setShowSantaHat] = useState(() => isChristmasSeason(new Date()));

  useEffect(() => {
    // Keep an already-open app in sync when the festive season ends.
    const timer = window.setInterval(() => setShowSantaHat(isChristmasSeason(new Date())), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className={`relative inline-flex overflow-visible ${className}`}>
      <img src="/logo.jpeg" alt={alt} className={imageClassName} />
      {showSantaHat && (
        <svg
          aria-hidden="true"
          viewBox="0 0 64 54"
          className="pointer-events-none absolute top-1/2 right-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
        >
          {/* Hat brim - white fur trim at the bottom, wraps around the logo */}
          <path
            d="M10 44 C10 44 46 44 46 44 C46 44 46 54 34 54 C24 54 14 44 10 44 Z"
            fill="#FFFDF8"
            opacity="0.9"
          />
          {/* Hat body - red conical shape, partially covers the logo */}
          <path
            d="M14 30 C14 30 44 10 54 10 C64 10 64 30 54 30 C54 30 44 44 34 44 C24 44 14 30 14 30 Z"
            fill="#C91832"
            opacity="0.95"
          />
          {/* Hat shadow - subtle shadow beneath the hat, extends under the logo */}
          <path
            d="M14 30 C34 10 46 10 56 30 C56 34 46 34 34 34 Z"
            fill="rgba(0, 0, 0, 0.15)"
            opacity="0.6"
          />
          {/* White fur band at the base of the hat - fluffy white line, on top of logo */}
          <path
            d="M12 45 C12 45 44 45 44 45 C44 45 46 43 36 41 C28 45 12 45 12 45 Z"
            fill="#FFFDF8"
            opacity="0.8"
          />
          {/* Metal buckle on the hat */}
          <rect x="34" y="22" width="6" height="10" fill="#DE8C00" rx="1"/>
          <rect x="34" y="22" width="6" height="10" stroke="#C91832" strokeWidth="1.5" rx="1"/>
          <line x1="34" y1="22" x2="34" y2="32" stroke="#C91832" strokeWidth="1"/>
          <line x1="40" y1="22" x2="40" y2="32" stroke="#C91832" strokeWidth="1"/>
          {/* Decorative stitching/line on the hat brim */}
          <path
            d="M16 48 C20 48 C24 48 C28 48 C32 48"
            stroke="#C91832"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          {/* Pom-pom at the tip of the hat */}
          <circle cx="32" cy="5" r="4" fill="#FFFDF8" stroke="#C91832" strokeWidth="1.5"/>
          <circle cx="32" cy="5" r="2" fill="#C91832"/>
        </svg>
      )}
    </span>
  );
}
