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
          <svg viewBox="0 0 72 72" fill="none">
            <path d="M34 58C38 45 42 31 48 13" stroke="#788C50" strokeWidth="2" strokeLinecap="round" />
            <path d="M39 43C26 46 17 41 14 31c11-5 22 0 26 9" fill="#80975A" />
            <path d="M42 34c-1-12 5-20 15-22 4 11-2 21-12 25" fill="#6F874A" />
            <path d="M36 51c-12 4-20 1-24-8 9-6 20-3 26 5" fill="#91A66A" />
            <path d="M46 25c-1-10 4-16 12-18 3 9-1 16-9 20" fill="#849B5C" />
            <path d="M31 58c-7 2-12 0-15-5 6-4 12-2 17 2" fill="#71894A" />
            <circle cx="55" cy="34" r="4" fill="#B94A4A" />
            <circle cx="61" cy="39" r="3.5" fill="#C65B55" />
            <circle cx="53" cy="43" r="3" fill="#A83D42" />
            <circle cx="56" cy="33" r="1" fill="#F4D2C8" opacity=".8" />
            <circle cx="62" cy="38" r=".9" fill="#F4D2C8" opacity=".8" />
          </svg>
        </span>
      ))}
    </div>
  );
}
