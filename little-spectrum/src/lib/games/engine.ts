export type {
  Participant,
  Submission,
  PhotoRef,
  SessionState,
  ValidationResult,
  RevealOutcome,
  EarlyRevealCheck,
  TurnStatus,
  PromptPick,
  GameEngine,
} from "./contract";
import type { Participant, SessionState, Submission, TurnStatus, EarlyRevealCheck } from "./contract";

// Shared helpers used by every game.

export function roundSubmissions(state: SessionState, round = state.round): Submission[] {
  return state.submissions.filter((s) => s.round === round);
}

export function findSubmission(
  state: SessionState,
  userId: string,
  kind: "clue" | "answer",
  round = state.round,
): Submission | undefined {
  return state.submissions.find((s) => s.userId === userId && s.kind === kind && s.round === round);
}

export function participant(state: SessionState, userId: string): Participant | undefined {
  return state.participants.find((p) => p.userId === userId);
}

export function nameOf(state: SessionState, userId: string): string {
  return participant(state, userId)?.name ?? "Someone";
}

export function possessive(name: string): string {
  return name.endsWith("s") ? `${name}'` : `${name}'s`;
}

export function joinNames(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

const COUNT_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

export function countWord(n: number): string {
  return COUNT_WORDS[n] ?? String(n);
}

export function pickUnused<T extends { id: string }>(items: T[], recentIds: string[], random: () => number): T {
  const recent = new Set(recentIds);
  const fresh = items.filter((item) => !recent.has(item.id));
  const pool = fresh.length > 0 ? fresh : items;
  return pool[Math.floor(random() * pool.length)];
}

export type NounForms = { one: string; many: string; pluralSubject?: boolean };

// Status line for games where everyone answers at once.
export function simultaneousTurnStatus(state: SessionState, userId: string, noun: NounForms): TurnStatus {
  if (state.status === "revealed") return { needsYou: false, line: "The reveal is ready." };
  const submitted = new Set(roundSubmissions(state).map((s) => s.userId));
  const subject = noun.pluralSubject ? noun.many : noun.one;
  const verb = noun.pluralSubject ? "are" : "is";
  if (!submitted.has(userId)) {
    const prefix = state.round > 1 ? `Attempt ${state.round}. ` : "";
    return { needsYou: true, line: `${prefix}Your ${subject} ${verb} needed.` };
  }
  if (state.participants.length < 2) {
    return { needsYou: false, line: "Locked in. Invite a friend to join." };
  }
  const pending = state.participants.filter((p) => !submitted.has(p.userId));
  if (pending.length === 1) {
    return { needsYou: false, line: `Waiting for ${possessive(pending[0].name)} ${subject}.` };
  }
  return {
    needsYou: false,
    line: `${countWord(submitted.size)} of ${countWord(state.participants.length).toLowerCase()} ${noun.many} are in.`,
  };
}

// Simultaneous games reveal early with at least two submitted players.
export function simultaneousEarlyRevealCheck(state: SessionState): EarlyRevealCheck {
  const pending = pendingParticipants(state).map((p) => p.userId);
  const submitted = state.participants.length - pending.length;
  if (submitted < 2) return { ok: false, reason: "At least two people need to answer before a reveal.", pending };
  return { ok: true, reason: "", pending };
}

export function allSubmitted(state: SessionState): boolean {
  return state.participants.length >= 2 && pendingParticipants(state).length === 0;
}

export function pendingParticipants(state: SessionState): Participant[] {
  const submitted = new Set(roundSubmissions(state).map((s) => s.userId));
  return state.participants.filter((p) => !submitted.has(p.userId));
}

export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length === 0 || text.length > max) return null;
  return text;
}
