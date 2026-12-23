import { useEffect, useId, useState } from "react";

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
  const hatId = useId().replace(/:/g, "");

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
          viewBox="0 0 120 90"
          className="pointer-events-none absolute left-1/2 top-[10%] z-20 h-auto w-3/5 max-w-14 -translate-x-1/2"
        >
          <defs>
            <linearGradient id={`${hatId}-velvet`} x1="25" y1="13" x2="90" y2="68" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F04A55" />
              <stop offset="0.48" stopColor="#CF1F35" />
              <stop offset="1" stopColor="#8F1025" />
            </linearGradient>
            <linearGradient id={`${hatId}-fur`} x1="20" y1="62" x2="48" y2="80" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#DCD6CF" />
            </linearGradient>
            <radialGradient id={`${hatId}-pom`} cx="0" cy="0" r="1" gradientTransform="matrix(12 0 0 12 104 25)" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.72" stopColor="#F7F2EC" />
              <stop offset="1" stopColor="#CFC8C1" />
            </radialGradient>
          </defs>
          <path
            d="M12 65C24 47 42 24 63 13 76 6 87 8 94 14c7 7 1 14-6 21-7 6-6 13 0 16 8 4 17-5 19-16 6 8 4 18-3 25-8 8-21 11-35 10L12 65Z"
            fill={`url(#${hatId}-velvet)`}
          />
          <path
            d="M23 60c13-19 28-36 45-44 8-3 14-4 20-1-15 4-28 17-39 32-7 9-12 16-15 21Z"
            fill="#FF8A83"
            opacity="0.38"
          />
          <path
            d="M39 62c10-8 18-20 25-32-3 15 0 27 9 37-11-1-23-2-34-5Z"
            fill="#720C20"
            opacity="0.3"
          />
          <path
            d="M32 58c13-15 24-30 37-39M58 62c8-8 13-16 17-25"
            fill="none"
            stroke="#791021"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            d="M12 62c9-1 18 2 28 2 10 0 17-2 26 0 5 1 10 1 13 5 3 4 0 10-5 11-5 2-10-2-15 0-6 2-11-2-17 0-7 2-12-2-18 0-7 2-14-1-18-4-4-3-3-9 0-12 2-1 4-2 6-2Z"
            fill={`url(#${hatId}-fur)`}
            stroke="#F8F5F0"
            strokeWidth="1.5"
          />
          <path
            d="M12 68c3-2 6-2 9-1m6 7c3-2 6-2 9-1m8-5c3-2 6-2 9-1m7 7c3-2 6-2 9-1m5-7c2-1 4-1 6 0"
            fill="none"
            stroke="#BDB5AD"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M15 65c14 2 27 3 40 2"
            fill="none"
            stroke="#FFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M98 23c-2-5 2-10 7-10 3-5 10-3 11 2 5 2 5 8 2 11 1 5-4 9-9 7-4 3-10 0-10-5-3-1-3-4-1-5Z"
            fill={`url(#${hatId}-pom)`}
            stroke="#D8D1C9"
            strokeWidth="1.5"
          />
          <path
            d="M102 19c2-2 4-2 6-1m3 13c2-1 3-2 3-4"
            fill="none"
            stroke="#FFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}
