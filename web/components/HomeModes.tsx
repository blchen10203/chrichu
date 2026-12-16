"use client";

import Link from "next/link";
import { useEffect, useState, type PointerEvent } from "react";
import { ModeArt, type Mode } from "@/components/ModeArt";
import { localDate } from "@/lib/engine/rounds";
import { SURVIVAL_HP, SURVIVAL_SECONDS } from "@/lib/engine/scoring";
import { activeOnly } from "@/lib/prefs";
import { browserStorage, currentStreak, load } from "@/lib/storage";

const modes: { id: Mode; name: string; detail: string }[] = [
  { id: "daily", name: "Daily", detail: "5 rounds every day" },
  { id: "infinite", name: "Infinite", detail: "Unlimited practice" },
  { id: "survival", name: "Survival", detail: `${SURVIVAL_HP} HP · ${SURVIVAL_SECONDS}s per round` },
  { id: "roulette", name: "Roulette", detail: "Rank all 13 divisions" },
];

// Pull just the arrow toward a nearby cursor. The link and its hit box never move.
function trackPointer(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const row = event.currentTarget;
  const box = row.getBoundingClientRect();
  const x = event.clientX - box.right + 24;
  const y = event.clientY - box.top - box.height / 2;
  const pull = Math.max(0, 1 - Math.hypot(x, y) / 135) * 0.26;
  row.style.setProperty("--pull-x", `${x * pull}px`);
  row.style.setProperty("--pull-y", `${y * pull}px`);
}

function ModeArrow() {
  return (
    <span aria-hidden="true" className="mode-arrow">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" width="24" height="24">
        <path d="M3 12h17m-7-7 7 7-7 7" />
        <path d="M3 12h17m-7-7 7 7-7 7" transform="translate(-24)" />
      </svg>
    </span>
  );
}

function ActiveToggle() {
  const on = activeOnly.useValue();
  return (
    <div className="home-filter">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby="active-note"
        onClick={() => activeOnly.set(!on)}
      >
        <span className="switch-track" aria-hidden="true" />
        Active fighters only
      </button>
      <p id="active-note">Applies to Infinite and Survival. The Daily always uses every fighter.</p>
    </div>
  );
}

function readProgress() {
  const today = localDate(new Date());
  const state = load(browserStorage());
  const day = state.daily.days[today];
  const streak = currentStreak(state, today);
  const daily = day?.done
    ? `${day.scores.reduce((a, b) => a + b, 0)} / 500`
    : day?.guesses.length ? `Resume round ${day.guesses.length + 1} of 5` : null;
  return { streak, daily };
}

export function HomeModes() {
  const [live, setLive] = useState<ReturnType<typeof readProgress> | null>(null);
  useEffect(() => {
    const update = () => setLive(readProgress());
    // Hydrate the local streak after the static first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLive(readProgress());
    window.addEventListener("storage", update);
    window.addEventListener("pageshow", update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  return (
    <>
      <div className="home-streak">
        {live && (
          <>
            <svg aria-hidden="true" width="17" height="19" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round">
              <path d="M4 8.5c-.5 2 1.4 3.2 2.4 3.6C5 6 11 4.9 10 1.5c3.5 2 5 4.9 4.5 8.1l2-1.6A8 8 0 1 1 4 8.5Z" />
              <path d="M7 19c-1-2.8 2.3-4.3 3.1-6.6 2.6 2.6 3.6 4.4 2.6 6.6" />
            </svg>
            <span>Streak: {live.streak} {live.streak === 1 ? "day" : "days"}</span>
          </>
        )}
      </div>
      <nav aria-label="Game modes" className="mode-list">
        {modes.map(({ id, name, detail }, i) => (
          <Link
            key={id}
            href={`/${id}`}
            className="mode-row"
            style={{ animationDelay: `${i * 52}ms` }}
            onPointerMove={trackPointer}
            onPointerLeave={({ currentTarget }) => {
              currentTarget.style.removeProperty("--pull-x");
              currentTarget.style.removeProperty("--pull-y");
            }}
          >
            <ModeArt mode={id} />
            <span className="mode-name font-display">{name}</span>
            <span className="mode-detail">{id === "daily" && live?.daily ? live.daily : detail}</span>
            <ModeArrow />
          </Link>
        ))}
      </nav>
      <ActiveToggle />
    </>
  );
}
