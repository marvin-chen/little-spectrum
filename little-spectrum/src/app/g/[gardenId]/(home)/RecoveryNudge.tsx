"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { NUDGE_SNOOZE_COOKIE, NUDGE_SNOOZE_SECONDS, type NudgeVariant } from "@/lib/recoveryNudge";
import { RecoveryCodeSheet } from "../RecoveryCodeSheet";

const COPY: Record<NudgeVariant, { title: string; body: string }> = {
  creator: {
    title: "Save a recovery code for this garden",
    body: "You started it. If you lose this phone or clear your browser, a code is the only way back in.",
  },
  player: {
    title: "Keep your gardens with you",
    body: "Your first reveal is in. Save a recovery code so a new phone does not mean starting over.",
  },
};

type Props = { gardenId: string; variant: NudgeVariant; hasCode: boolean };

// Stays mounted after a code is saved. The page re-renders then, and unmounting would tear down the sheet showing the code.
export function RecoveryNudge({ gardenId, variant, hasCode }: Props) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [snoozed, setSnoozed] = useState(false);
  const copy = COPY[variant];
  const done = hasCode || saved;

  return (
    <>
      {!snoozed && !done ? (
        <section
          aria-labelledby="recovery-nudge-title"
          className="anim-rise mb-7 rounded-group bg-surface p-5 shadow-card ring-1 ring-line"
        >
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-tile bg-amber-soft text-amber-ink">
              <KeyRound className="size-6" strokeWidth={1.6} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p id="recovery-nudge-title" className="text-headline font-semibold">
                {copy.title}
              </p>
              <p className="mt-1 text-footnote text-ink-2">{copy.body}</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button size="sm" accent="amber" onClick={() => setOpen(true)}>
              Save a code
            </Button>
            <Button
              size="sm"
              variant="plain"
              onClick={() => {
                document.cookie = `${NUDGE_SNOOZE_COOKIE}=1; Max-Age=${NUDGE_SNOOZE_SECONDS}; Path=/; SameSite=Lax`;
                setSnoozed(true);
              }}
            >
              Not now
            </Button>
          </div>
        </section>
      ) : null}
      <RecoveryCodeSheet
        gardenId={gardenId}
        open={open}
        onClose={() => setOpen(false)}
        saved={done}
        onSaved={() => setSaved(true)}
      />
    </>
  );
}
