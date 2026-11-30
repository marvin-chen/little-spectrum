import { describe, expect, it } from "vitest";
import { recoveryNudgeVariant } from "./recoveryNudge";

const guest = { isGuest: true, snoozed: false, isCreator: false, hasReveal: false };

describe("recoveryNudgeVariant", () => {
  it("shows the creator prompt right away", () => {
    expect(recoveryNudgeVariant({ ...guest, isCreator: true })).toBe("creator");
  });

  it("waits for a first reveal before prompting a member", () => {
    expect(recoveryNudgeVariant(guest)).toBeNull();
    expect(recoveryNudgeVariant({ ...guest, hasReveal: true })).toBe("player");
  });

  it("stays quiet for kept accounts", () => {
    expect(recoveryNudgeVariant({ ...guest, isGuest: false, isCreator: true, hasReveal: true })).toBeNull();
  });

  it("stays quiet while snoozed", () => {
    expect(recoveryNudgeVariant({ ...guest, snoozed: true, isCreator: true, hasReveal: true })).toBeNull();
  });
});
