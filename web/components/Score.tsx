import type { ReactNode } from "react";
import { useTween } from "@/lib/useTween";

// Move the true value, the score and its meter together.
export const useRevealProgress = () => useTween(0, 1, 760, 90);

export const quality = (score: number, lightness: string) => `hsl(${Math.round(score * 1.3)} 75% ${lightness})`;

function HitBurst() {
  return (
    <svg aria-hidden="true" className="hit-burst" viewBox="0 0 100 100" fill="none" stroke="currentColor">
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={i % 2 ? "M50 9v7" : "M50 3v11"} strokeWidth={i % 2 ? 2 : 3}
          transform={`rotate(${i * 30} 50 50)`} strokeLinecap="round" />
      ))}
    </svg>
  );
}

type Props = { score: number; progress: number; hpLost?: number; children: ReactNode };

export function Score({ score, progress, hpLost, children }: Props) {
  const shown = Math.round(score * progress);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <div className="score-number font-display" style={{ color: quality(shown, "var(--quality-text)") }}>
            <span data-testid="score" aria-hidden="true">{shown}</span>
            {score === 100 && <HitBurst />}
          </div>
          <div aria-hidden="true" className="font-display text-[28px] font-light text-muted">/ 100</div>
          <span className="sr-only">{score} out of 100</span>
        </div>
        <div className="score-verdict text-right text-sm text-muted">
          {children}
          {hpLost !== undefined && <div className="text-text">−{hpLost.toFixed(1)} HP</div>}
        </div>
      </div>
      <div aria-hidden="true" className="h-1.5 rounded-full bg-line">
        <div
          className="h-full rounded-full"
          style={{ transformOrigin: "left", transform: `scaleX(${score * progress / 100})`, background: quality(shown, "var(--quality-bar)") }}
        />
      </div>
    </div>
  );
}

// Render the final text on the first frame, including on restored result screens.
export function ResultNumber({ value }: { value: number }) {
  return (
    <span className="result-number">
      {Array.from(String(value), (digit, i) => (
        <span key={i} style={{ animationDelay: `${i * 65}ms` }}>{digit}</span>
      ))}
    </span>
  );
}
