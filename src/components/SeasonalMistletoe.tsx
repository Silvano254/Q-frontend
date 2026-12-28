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
            <path d="M36 61C36 48 37 34 41 17M37 47C29 42 23 36 19 29M39 39C47 35 53 29 57 22" stroke="#788C50" strokeWidth="2" strokeLinecap="round" />
            <path d="M38 51C28 53 20 49 17 41c7-7 18-5 23 2" fill="#84995E" />
            <path d="M39 48c8-5 17-4 22 2-5 8-14 10-23 4" fill="#71894D" />
            <path d="M38 39c-9 1-16-4-18-12 8-5 17-1 21 6" fill="#91A66A" />
            <path d="M41 36c7-6 16-6 21-1-4 8-12 11-21 7" fill="#7A9254" />
            <path d="M40 28c-7 0-12-5-12-11 7-4 14 0 16 6" fill="#879D5C" />
            <path d="M18 42c6 3 12 5 19 5m-15-20c5 2 10 5 17 10m-8-18c4 2 7 5 10 9m-1 13c5-3 10-5 16-6m-14-4c5-4 10-6 15-7" stroke="#607846" strokeWidth="1" strokeLinecap="round" opacity=".7" />
            <circle cx="49" cy="18" r="4.2" fill="#F4F0D9" stroke="#B8B9A4" strokeWidth="1.2" />
            <circle cx="57" cy="19" r="3.8" fill="#FBF8E8" stroke="#B8B9A4" strokeWidth="1.2" />
            <circle cx="54" cy="27" r="4" fill="#EFEBD4" stroke="#B8B9A4" strokeWidth="1.2" />
            <circle cx="50" cy="17" r="1.1" fill="#FFF" />
            <circle cx="58" cy="18" r="1" fill="#FFF" />
            <circle cx="55" cy="26" r="1" fill="#FFF" />
          </svg>
        </span>
      ))}
    </div>
  );
}
