"use client";

import { useState, type CSSProperties } from "react";
import { RotateCcw } from "lucide-react";
import { GardenScene, type PlacedItem } from "@/components/garden/GardenScene";
import { GameMotif } from "@/components/games/motifs/GameMotif";
import { GAMES, GAME_KEYS } from "@/lib/games";

export type Season = "spring" | "summer" | "autumn" | "winter";

export function seasonForMonth(monthIndex: number): Season {
  if (monthIndex >= 2 && monthIndex <= 4) return "spring";
  if (monthIndex >= 5 && monthIndex <= 7) return "summer";
  if (monthIndex >= 8 && monthIndex <= 10) return "autumn";
  return "winter";
}

type Blossom = {
  left: string;
  dur: string;
  delay: string;
  dx: string;
  rot: string;
  size: number;
  op: number;
  color: string;
  kind: "flower" | "petal";
};

const BLOSSOMS: Blossom[] = [
  {
    left: "6%",
    dur: "14s",
    delay: "-2.1s",
    dx: "44px",
    rot: "220deg",
    size: 18,
    op: 0.48,
    color: "#f6a6b8",
    kind: "flower",
  },
  {
    left: "15%",
    dur: "17s",
    delay: "-9.4s",
    dx: "-32px",
    rot: "-180deg",
    size: 12,
    op: 0.42,
    color: "#ff9e85",
    kind: "petal",
  },
  {
    left: "24%",
    dur: "13s",
    delay: "-5.2s",
    dx: "36px",
    rot: "260deg",
    size: 16,
    op: 0.45,
    color: "#f9cf72",
    kind: "flower",
  },
  {
    left: "35%",
    dur: "16s",
    delay: "-12.6s",
    dx: "-42px",
    rot: "-240deg",
    size: 13,
    op: 0.38,
    color: "#b7a3f5",
    kind: "petal",
  },
  {
    left: "46%",
    dur: "15s",
    delay: "-3.8s",
    dx: "52px",
    rot: "190deg",
    size: 17,
    op: 0.44,
    color: "#f6a6b8",
    kind: "flower",
  },
  {
    left: "58%",
    dur: "18s",
    delay: "-10.5s",
    dx: "-38px",
    rot: "-210deg",
    size: 11,
    op: 0.4,
    color: "#ff9e85",
    kind: "petal",
  },
  {
    left: "69%",
    dur: "13.5s",
    delay: "-6.7s",
    dx: "46px",
    rot: "240deg",
    size: 19,
    op: 0.46,
    color: "#b7a3f5",
    kind: "flower",
  },
  {
    left: "79%",
    dur: "16.5s",
    delay: "-1.4s",
    dx: "-34px",
    rot: "-170deg",
    size: 13,
    op: 0.42,
    color: "#f9cf72",
    kind: "petal",
  },
  {
    left: "88%",
    dur: "14.5s",
    delay: "-8.3s",
    dx: "30px",
    rot: "200deg",
    size: 17,
    op: 0.46,
    color: "#f6a6b8",
    kind: "flower",
  },
  {
    left: "94%",
    dur: "15.5s",
    delay: "-13.1s",
    dx: "-28px",
    rot: "-230deg",
    size: 12,
    op: 0.38,
    color: "#8ad3ab",
    kind: "petal",
  },
];

function BlossomSvg({ kind, color, size }: { kind: "flower" | "petal"; color: string; size: number }) {
  if (kind === "petal") {
    return (
      <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden>
        <path
          d="M8 1.5C11.2 3.2 13 6.8 11.4 10.6C10.3 13 8.8 14.2 8 14.5C7.2 14.2 5.7 13 4.6 10.6C3 6.8 4.8 3.2 8 1.5Z"
          fill={color}
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <g fill={color}>
        <ellipse cx="12" cy="6.2" rx="3.1" ry="4.4" />
        <ellipse cx="17.5" cy="10.2" rx="3.1" ry="4.4" transform="rotate(72 17.5 10.2)" />
        <ellipse cx="15.4" cy="16.7" rx="3.1" ry="4.4" transform="rotate(144 15.4 16.7)" />
        <ellipse cx="8.6" cy="16.7" rx="3.1" ry="4.4" transform="rotate(216 8.6 16.7)" />
        <ellipse cx="6.5" cy="10.2" rx="3.1" ry="4.4" transform="rotate(288 6.5 10.2)" />
      </g>
      <circle cx="12" cy="12" r="2.4" fill="#fff7e6" />
    </svg>
  );
}

export function LandingPetals() {
  return (
    <div data-testid="landing-petals" aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {BLOSSOMS.map((b, i) => (
        <span
          key={i}
          className="anim-petal-fall absolute top-0"
          style={
            {
              left: b.left,
              "--dur": b.dur,
              "--delay": b.delay,
              "--dx": b.dx,
              "--rot": b.rot,
              "--op": Math.min(0.68, b.op + 0.18),
            } as CSSProperties
          }
        >
          <BlossomSvg kind={b.kind} color={b.color} size={b.size} />
        </span>
      ))}
    </div>
  );
}

export function LandingGardenPreview({ theme, items }: { theme: string; items: PlacedItem[] }) {
  const [run, setRun] = useState(0);

  function replay() {
    setRun((n) => n + 1);
  }

  return (
    <div
      data-testid="landing-garden"
      className="anim-rise overflow-hidden rounded-group bg-surface shadow-float ring-1 ring-line"
      style={{ "--i": 1 } as CSSProperties}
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
        <button
          type="button"
          onClick={replay}
          aria-label="Replay garden growth"
          className="glass pressable absolute right-2.5 bottom-2.5 inline-flex h-7 items-center gap-1 rounded-capsule px-2.5 text-caption font-semibold lowercase text-ink hover:bg-surface/80"
        >
          <RotateCcw className="size-3" strokeWidth={1.6} aria-hidden />
          replay
        </button>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
        {GAME_KEYS.map((game, i) => (
          <span
            key={game}
            title={GAMES[game].name}
            className="anim-rise transition-transform duration-200 ease-[var(--ease-out-soft)] hover:-translate-y-0.5"
            style={{ "--i": i + 2 } as CSSProperties}
          >
            <GameMotif game={game} size={42} className="shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}
