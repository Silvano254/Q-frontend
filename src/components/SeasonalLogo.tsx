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
          className="pointer-events-none absolute -right-[8%] -top-[22%] z-10 h-[62%] w-[62%] -rotate-[12deg] drop-shadow-md"
        >
          <path d="M7 39C20 30 35 15 43 4c8 9 13 20 15 32-16-3-34-1-49 8L7 39Z" fill="#D71920" />
          <path d="M7 39c14-8 35-11 51-5l2 8c-17-5-37-2-50 6l-3-9Z" fill="#FFFDF8" />
          <path d="M7 39c14-8 35-11 51-5" fill="none" stroke="#E5E7EB" strokeWidth="2" />
          <circle cx="44" cy="6" r="6" fill="#FFFDF8" stroke="#E5E7EB" strokeWidth="1.5" />
        </svg>
      )}
    </span>
  );
}