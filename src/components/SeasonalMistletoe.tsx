import { useEffect, useState } from "react";
import { isChristmasSeason } from "../utils/seasonal";

const pieces = ["one", "two", "three", "four", "five", "six", "seven", "eight"];

export default function SeasonalMistletoe() {
  const [isVisible, setIsVisible] = useState(() => isChristmasSeason(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => setIsVisible(isChristmasSeason(new Date())), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="seasonal-mistletoe-layer" aria-hidden="true">
      {pieces.map((piece) => (
        <span className={`seasonal-mistletoe-piece seasonal-mistletoe-piece--${piece}`} key={piece}>
          <svg viewBox="0 0 76 76" fill="none">
            <path d="M32 68C35 55 38 42 40 29c1-8 4-14 9-19M34 57C25 51 18 43 14 34M37 47c10-4 18-11 23-20M39 37C31 32 26 25 24 17" stroke="#657A43" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M34 57C23 62 13 59 7 50c6-10 18-11 28-3 2 3 2 7-1 10Z" fill="#829958" stroke="#657A43" strokeWidth="1" />
            <path d="M37 50c7-10 19-13 29-8-1 12-10 19-26 16-3-2-4-5-3-8Z" fill="#91A66A" stroke="#657A43" strokeWidth="1" />
            <path d="M36 43C24 43 15 36 13 25c10-7 22-3 27 9 0 4-1 7-4 9Z" fill="#91A66A" stroke="#657A43" strokeWidth="1" />
            <path d="M40 37c5-12 16-18 28-14 1 12-7 21-22 23-4-1-6-4-6-9Z" fill="#829958" stroke="#657A43" strokeWidth="1" />
            <path d="M41 29C33 21 32 11 39 3c11 4 15 14 9 25-2 2-5 2-7 1Z" fill="#9BAE70" stroke="#657A43" strokeWidth="1" />
            <path d="M10 51c7 1 14 2 22 5M16 27c7 3 13 7 20 13m-8-21c4 4 8 9 12 15m3 2c5-7 11-12 18-15m-21 26c7-5 14-8 22-9m-16-30c3 5 4 10 4 15" stroke="#607846" strokeWidth="1.1" strokeLinecap="round" opacity=".78" />
            <path d="M43 40c5 0 8 4 7 8m2-11c5-2 9 1 9 5m-7 8c5-1 8 2 8 6m-13-1c3 2 4 5 3 8" stroke="#7D5A36" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="44" cy="44" r="6.1" fill="#FFFDF2" stroke="#BDBCA9" strokeWidth="1.2" />
            <circle cx="55" cy="41" r="5.9" fill="#F6F3E5" stroke="#BDBCA9" strokeWidth="1.2" />
            <circle cx="57" cy="52" r="6.1" fill="#FFFDF2" stroke="#BDBCA9" strokeWidth="1.2" />
            <circle cx="47" cy="57" r="5.8" fill="#F6F3E5" stroke="#BDBCA9" strokeWidth="1.2" />
            <circle cx="50" cy="49" r="5.9" fill="#FBF8E9" stroke="#BDBCA9" strokeWidth="1.2" />
            <circle cx="42" cy="42" r="1.8" fill="#FFF" />
            <circle cx="53" cy="39" r="1.7" fill="#FFF" />
            <circle cx="55" cy="50" r="1.8" fill="#FFF" />
            <circle cx="45" cy="55" r="1.6" fill="#FFF" />
          </svg>
        </span>
      ))}
    </div>
  );
}
