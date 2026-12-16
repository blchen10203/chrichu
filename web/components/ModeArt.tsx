// Each mark has the same 100-unit canvas. The paths stay still while their groups
// turn, stretch or pulse. Keep coordinates deterministic for static rendering.
export type Mode = "daily" | "infinite" | "survival" | "roulette";

const spokes = Array.from({ length: 20 }, (_, i) => (
  <path key={i} transform={`rotate(${i * 18} 50 50)`} d="M45 4h10l-3 28h-4Z" />
));

const loop = "M50 50C67 16 91 24 91 50S67 84 50 50 9 24 9 50 33 84 50 50Z";
const ribbon = [18, 12, 6].map((width, i) => (
  <path key={width} d={loop} strokeWidth={width} stroke={i === 1 ? "var(--color-bg)" : "currentColor"} />
));

const blades = Array.from({ length: 12 }, (_, i) => (
  <path key={i} transform={`rotate(${i * 30} 50 50)`} d="M50 4a46 46 0 0 1 16 2.9Q40 10 37 44Q31 19 50 4Z" />
));

export function ModeArt({ mode }: { mode: Mode }) {
  return (
    <svg viewBox="0 0 100 100" className={`mode-art art-${mode}`} fill="currentColor" aria-hidden="true">
      {mode === "daily" && <g>{spokes}</g>}
      {mode === "infinite" && <g fill="none">{ribbon}</g>}
      {mode === "survival" && (
        <g>
          {/* The bars form a heart at rest and echo a heartbeat on selection. */}
          {[18, 27, 31, 32, 30, 25, 19, 25, 30, 32, 31, 27, 18].map((top, i) => (
            <rect key={i} x={5 + i * 7} y={46 - top} width="5" height={top + 44 - Math.abs(6 - i) * 6.3}
              rx="2.5" style={{ transitionDelay: `${Math.abs(6 - i) * 18}ms` }} />
          ))}
        </g>
      )}
      {mode === "roulette" && <g>{blades}</g>}
    </svg>
  );
}
