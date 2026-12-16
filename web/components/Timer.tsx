"use client";

import { useEffect, useRef, useState } from "react";

export function Timer({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [left, setLeft] = useState(seconds);
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });

  // The clock exists only after mount. Checking a deadline (not counting ticks) survives a slept tab.
  useEffect(() => {
    const deadline = Date.now() + seconds * 1000;
    const id = setInterval(() => {
      const ms = deadline - Date.now();
      if (ms <= 0) {
        clearInterval(id);
        setLeft(0);
        expire.current();
      } else {
        setLeft(Math.ceil(ms / 1000));
      }
    }, 250);
    return () => clearInterval(id);
  }, [seconds]);

  return (
    <div role="timer" aria-label="Time left" className="round-clock font-display" data-urgent={left <= 5}>
      <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" strokeWidth="3">
        <circle cx="20" cy="20" r="18" stroke="var(--color-line)" />
        <circle
          cx="20" cy="20" r="18" pathLength="1" stroke="currentColor"
          strokeDasharray="1" strokeDashoffset={1 - left / seconds} strokeLinecap="round"
          transform="rotate(-90 20 20)"
        />
      </svg>
      <span key={left}>{left}s</span>
    </div>
  );
}
