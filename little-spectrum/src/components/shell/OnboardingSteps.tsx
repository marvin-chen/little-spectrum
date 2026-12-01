"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";

const STEPS = [
  { step: 1, label: "You" },
  { step: 2, label: "Your garden" },
] as const;

export function OnboardingSteps({ current }: { current: 1 | 2 }) {
  return (
    <ol
      aria-label="Setup steps"
      className="inline-flex w-fit items-center gap-1 rounded-capsule bg-fill p-1 text-caption font-semibold"
    >
      {STEPS.map(({ step, label }) => {
        const active = step === current;
        const done = step < current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className={cn(
              "relative z-10 flex items-center gap-1.5 rounded-capsule px-3 py-1 transition-colors",
              active ? "text-ink" : done ? "text-ink-2" : "text-ink-3",
            )}
          >
            {active ? (
              <motion.span
                layoutId="onboarding-step-pill"
                aria-hidden
                transition={{ type: "spring", stiffness: 500, damping: 38, mass: 0.8 }}
                className="glass absolute inset-0 -z-10 rounded-capsule bg-surface shadow-card"
              />
            ) : null}
            <span className="tabular-nums opacity-70">{step}</span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
