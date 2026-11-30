"use client";

import { useState, type CSSProperties } from "react";
import { RotateCcw } from "lucide-react";
import { GardenScene, type PlacedItem } from "@/components/garden/GardenScene";
import { GameMotif } from "@/components/games/motifs/GameMotif";
import { GAME_KEYS } from "@/lib/games";

export type Season = "spring" | "summer" | "autumn" | "winter";

export function seasonForMonth(monthIndex: number): Season {
  if (monthIndex >= 2 && monthIndex <= 4) return "spring";
  if (monthIndex >= 5 && monthIndex <= 7) return "summer";
  if (monthIndex >= 8 && monthIndex <= 10) return "autumn";
  return "winter";
}

type Particle = { left: string; top?: string; dur: string; delay: string; dx: string; rot: string; size: number };

const PARTICLES: Particle[] = [
  { left: "14%", top: "62%", dur: "9.5s", delay: "-1.2s", dx: "22px", rot: "130deg", size: 9 },
  { left: "34%", top: "74%", dur: "11s", delay: "-4.8s", dx: "-16px", rot: "-110deg", size: 7 },
  { left: "58%", top: "58%", dur: "8.8s", delay: "-2.5s", dx: "26px", rot: "160deg", size: 8 },
  { left: "78%", top: "70%", dur: "10.4s", delay: "-6.4s", dx: "-14px", rot: "-95deg", size: 7 },
  { left: "89%", top: "64%", dur: "9.2s", delay: "-3.6s", dx: "18px", rot: "140deg", size: 8 },
];

function SeasonalParticles({ season }: { season: Season }) {
  const rising = season === "summer";
  const color =
    season === "spring" ? "#f8b4c8" : season === "summer" ? "#ffd978" : season === "autumn" ? "#ef8b57" : "#ffffff";

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {PARTICLES.map((p, i) => (
        <svg
          key={i}
          viewBox="0 0 12 12"
          width={p.size}
          height={p.size}
          className={rising ? "anim-drift-up absolute" : "anim-drift-down absolute top-0"}
          style={
            {
              left: p.left,
              top: rising ? p.top : undefined,
              "--dur": p.dur,
              "--delay": p.delay,
              "--dx": p.dx,
              "--rot": p.rot,
            } as CSSProperties
          }
        >
          {season === "winter" || season === "summer" ? (
            <circle cx="6" cy="6" r={season === "summer" ? 3.2 : 3.8} fill={color} />
          ) : (
            <ellipse cx="6" cy="6" rx="4.8" ry="2.7" fill={color} transform="rotate(-24 6 6)" />
          )}
        </svg>
      ))}
    </div>
  );
}

export function LandingGardenPreview({ theme, items }: { theme: string; items: PlacedItem[] }) {
  const [run, setRun] = useState(0);
  const season = seasonForMonth(new Date().getMonth());

  function replay() {
    setRun((n) => n + 1);
  }

  return (
    <div
      data-testid="landing-garden"
      className="anim-mask-circle overflow-hidden rounded-group bg-surface shadow-card ring-1 ring-line lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:self-center"
    >
      <div className="group relative overflow-hidden">
        <div
          onClick={replay}
          className="cursor-pointer transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.015]"
        >
          <GardenScene
            key={run}
            theme={theme}
            items={items}
            compact
            className="block h-44 w-full sm:aspect-[2/1] sm:h-auto"
            animate="story"
          />
        </div>
        <SeasonalParticles season={season} />
        <button
          type="button"
          onClick={replay}
          aria-label="Replay garden growth"
          className="glass pressable absolute right-2.5 bottom-2.5 inline-flex h-7 items-center gap-1 rounded-capsule px-2.5 text-caption font-semibold lowercase text-ink hover:bg-surface/80"
        >
          <RotateCcw className="size-3" strokeWidth={1.75} aria-hidden />
          replay
        </button>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-line px-3.5 py-3">
        {GAME_KEYS.map((game) => (
          <GameMotif key={game} game={game} size={42} className="shrink-0" />
        ))}
      </div>
    </div>
  );
}
