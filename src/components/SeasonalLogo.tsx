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
          viewBox="0 0 64 48"
          className="pointer-events-none absolute left-1/2 top-[12%] z-20 h-auto w-3/5 max-w-12 -translate-x-1/2"
        >
          <path
            d="M7 38C15 26 26 13 40 6c5-2 11 0 13 5 2 6-3 11-8 16-4 4-6 7-6 12H7Z"
            fill="#C91832"
          />
          <path
            d="M7 38C15 26 26 13 40 6c5-2 11 0 13 5 2 6-3 11-8 16-4 4-6 7-6 12"
            fill="none"
            stroke="#A9152A"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M7 35c6 0 13 1 20 1 7 0 12-1 16-1 4 0 6 2 6 5s-2 5-6 5c-5 0-10-1-16-1-7 0-14 1-20 1-4 0-6-2-6-5s2-5 6-5Z"
            fill="#FFFDF8"
          />
          <path
            d="M8 39c7 0 13 1 19 1 7 0 12-1 17-1"
            fill="none"
            stroke="#E8E2D8"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="53" cy="10" r="5" fill="#FFFDF8" stroke="#E8E2D8" strokeWidth="1.5" />
        </svg>
      )}
    </span>
  );
}
