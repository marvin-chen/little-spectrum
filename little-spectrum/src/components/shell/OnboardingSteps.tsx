"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";

type Props = {
  current: 1 | 2;
  step1Href?: string;
  step2Href?: string;
};

export function OnboardingSteps({ current, step1Href, step2Href }: Props) {
  const steps = [
    { step: 1 as const, label: "You", href: current === 1 ? undefined : step1Href, dir: "nav-back" },
    { step: 2 as const, label: "Your garden", href: current === 2 ? undefined : step2Href, dir: "nav-forward" },
  ];

  return (
    <nav aria-label="Setup steps">
      <ol className="inline-flex w-fit items-center gap-1 rounded-capsule bg-fill p-1 text-caption font-semibold">
        {steps.map(({ step, label, href, dir }) => {
          const active = step === current;
          const pill = active ? (
            <motion.span
              layoutId="onboarding-step-pill"
              aria-hidden
              transition={{ type: "spring", stiffness: 500, damping: 38, mass: 0.8 }}
              className="glass absolute inset-0 -z-10 rounded-capsule bg-surface shadow-card"
            />
          ) : null;

          const inner = (
            <>
              {pill}
              <span className="tabular-nums opacity-70">{step}</span>
              <span>{label}</span>
            </>
          );

          return (
            <li key={step} aria-current={active ? "step" : undefined} className="relative z-10">
              {href ? (
                <Link
                  href={href}
                  transitionTypes={[dir]}
                  className="pressable flex items-center gap-1.5 rounded-capsule px-3 py-1 text-ink-2 transition-colors hover:bg-fill hover:text-ink"
                >
                  {inner}
                </Link>
              ) : (
                <span
                  className={cn(
                    "flex items-center gap-1.5 rounded-capsule px-3 py-1",
                    active ? "text-ink" : "text-ink-3",
                  )}
                >
                  {inner}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
