"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { createRecoveryCodeAction } from "./settings/accountActions";

type Props = {
  gardenId: string;
  open: boolean;
  onClose: () => void;
  saved: boolean;
  onSaved: () => void;
};

export function RecoveryCodeSheet({ gardenId, open, onClose, saved, onSaved }: Props) {
  const [code, setCode] = useState<string | null>(null);
  const [creating, startCreate] = useTransition();

  function close() {
    onClose();
    setCode(null);
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Your recovery code"
      description="Save it in a password manager or write it down. Anyone with this code can open your gardens, and it is shown only once."
      footer={null}
    >
      {code ? (
        <div className="flex flex-col gap-4">
          <p className="rounded-row bg-fill px-4 py-4 text-center font-mono text-title-2 font-bold tracking-wider text-ink">
            {code}
          </p>
          <Button
            full
            variant="glass"
            onClick={async () => {
              await navigator.clipboard.writeText(code);
              toast.success("Recovery code copied");
            }}
          >
            Copy code
          </Button>
          <Button full onClick={close}>
            Done
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 pb-2">
          <p className="text-callout text-ink-2">
            {saved
              ? "Making a new code replaces the one you saved before, so the old code stops working."
              : "Creating a code takes a moment. You will see it once."}
          </p>
          <Button
            full
            size="lg"
            loading={creating}
            onClick={() =>
              startCreate(async () => {
                const result = await createRecoveryCodeAction(gardenId);
                if (result.code) {
                  setCode(result.code);
                  onSaved();
                } else toast.error(result.error ?? "Could not create a code.");
              })
            }
          >
            {saved ? "Make a new code" : "Create code"}
          </Button>
        </div>
      )}
    </Sheet>
  );
}
