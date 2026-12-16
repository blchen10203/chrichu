"use client";

import { useLayoutEffect, useRef } from "react";

// Change the actual text immediately. Roll only the digits that moved, with no
// queue of old values following the pointer during a drag or a long press.
export function Estimate({ value, label }: { value: number; label: string }) {
  const row = useRef<HTMLDivElement>(null);
  const previous = useRef({ value, label, at: -Infinity });

  useLayoutEffect(() => {
    const before = previous.current;
    const at = performance.now();
    previous.current = { value, label, at };
    if (!row.current || value === before.value || at - before.at < 90 ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const offset = before.label.length - label.length;
    const start = value > before.value ? "35%" : "-35%";
    const animations: Animation[] = [];
    Array.from(row.current.children).forEach((digit, i) => {
      if (!/\d/.test(label[i]) || label[i] === before.label[i + offset]) return;
      animations.push(digit.animate(
        [{ transform: `translateY(${start})`, opacity: 0.55 }, { transform: "translateY(0)", opacity: 1 }],
        { duration: 175, easing: "cubic-bezier(.2,.75,.15,1)" },
      ));
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [value, label]);

  return (
    <div ref={row} data-testid="guess-value" aria-hidden="true" className="estimate font-display">
      {Array.from(label, (ch, i) => <span key={label.length - i}>{ch}</span>)}
    </div>
  );
}
