export const NUDGE_SNOOZE_COOKIE = "ls_code_snooze";
export const NUDGE_SNOOZE_SECONDS = 3 * 24 * 60 * 60;

export type NudgeVariant = "creator" | "player";

/** Which Home prompt to show a guest who has no recovery code, or null for none. */
export function recoveryNudgeVariant(input: {
  isGuest: boolean;
  snoozed: boolean;
  isCreator: boolean;
  hasReveal: boolean;
}): NudgeVariant | null {
  if (!input.isGuest || input.snoozed) return null;
  if (input.isCreator) return "creator";
  return input.hasReveal ? "player" : null;
}
