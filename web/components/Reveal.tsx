import { useEffect, type ReactNode } from "react";
import { Stage } from "@/components/stages";
import { bigButton, FighterRows, Header, panel } from "@/components/RoundShell";
import { snapValue } from "@/lib/engine/scale";
import { useFormat } from "@/lib/units";
import { Score, useRevealProgress } from "@/components/Score";
import type { Fighter, Metric } from "@/lib/engine/types";

type Props = {
  modeLabel: string;
  top?: ReactNode;
  metric: Metric;
  refFighter: Fighter;
  target: Fighter;
  refValue: number;
  guess: number;
  actual: number;
  score: number;
  hpLost?: number;
  nextLabel: string;
  onNext: () => void;
};

export function Reveal({ modeLabel, top, metric, refFighter, target, refValue, guess, actual, score, hpLost, nextLabel, onNext }: Props) {
  const spotOn = guess === snapValue(metric, actual);
  const formatValue = useFormat();
  const good = score >= 80;

  const progress = useRevealProgress();
  const truth = progress === 1 ? actual : guess + (actual - guess) * progress;
  const stage = { metric, refValue, value: guess, actual: truth, refId: refFighter.id, targetId: target.id };

  // Haptic confirmation on every answer, stronger on good ones; navigator.vibrate is missing on iOS Safari, so it's a no-op there.
  useEffect(() => {
    navigator.vibrate?.(spotOn ? [30, 60, 30, 60, 90] : good ? 40 : 15);
  }, [good, spotOn]);

  return (
    <>
      <Header modeLabel={modeLabel} top={top} />
      <Score score={score} progress={progress} hpLost={hpLost}>
        {spotOn ? "Spot on" : `${formatValue(metric, Math.abs(guess - actual))} ${guess < actual ? "too low" : "too high"}`}
      </Score>
      <div className={panel}>
        <Stage {...stage} />
        <FighterRows metric={metric} refFighter={refFighter} target={target} refValue={refValue} />
        <div className="comparison flex gap-6">
          <div className="flex flex-1 flex-col gap-1">
            <div className="text-xs text-muted">Your estimate</div>
            <div data-testid="your-estimate" className="font-display text-[32px] font-light leading-none">{formatValue(metric, guess)}</div>
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <div className="text-xs text-muted">Actual</div>
            <div className="self-start border-b border-dashed border-truth text-truth font-display text-[32px] font-light leading-none">{formatValue(metric, actual)}</div>
          </div>
        </div>
      </div>
      <button type="button" className={bigButton} onClick={onNext}>
        {nextLabel}
      </button>
    </>
  );
}
