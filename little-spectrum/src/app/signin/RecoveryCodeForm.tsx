"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import { restoreWithCodeAction, type SignInState } from "./actions";

export function RecoveryCodeForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(restoreWithCodeAction, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Recovery code" hint="Four groups of four characters, from Settings on the device you used.">
        <TextInput
          name="code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="XXXX-XXXX-XXXX-XXXX"
          required
        />
      </Field>
      {state.error ? (
        <p role="alert" className="rounded-row bg-danger-soft px-4 py-3 text-callout text-danger">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" variant="glass" loading={pending}>
        Restore my gardens
      </Button>
    </form>
  );
}
