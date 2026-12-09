import { describe, expect, it } from "vitest";
import type { HueKnewResult } from "./games/hueKnew";
import { drawShareCard, hueKnewCardContent, SHARE_CARD_SIZE } from "./shareCard";

const result: HueKnewResult = {
  target: 62,
  clue: "Sunday pancakes",
  guesses: [
    { userId: "user-ana-1234", guess: 60, score: 98 },
    { userId: "user-bo-5678", guess: 40, score: 78 },
  ],
  shared: 88,
  missing: [],
  suggestedClueGiverId: "user-ana-1234",
};
const scale = { left: "Cold", right: "Hot" };
const site = "https://huelet.example";

function fakeContext() {
  const texts: string[] = [];
  const calls: string[] = [];
  const target: Record<string, unknown> = {
    measureText: (text: string) => ({ width: text.length * 20 }),
    fillText: (text: string) => texts.push(text),
  };
  const ctx = new Proxy(target, {
    get(obj, prop: string) {
      if (prop in obj) return obj[prop];
      return (...args: unknown[]) => {
        calls.push(prop);
        void args;
      };
    },
    set(obj, prop: string, value) {
      obj[prop] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, texts, calls };
}

describe("hueKnewCardContent", () => {
  it("builds the card from the shared score and the scale", () => {
    expect(hueKnewCardContent(result, scale, site)).toEqual({
      eyebrow: "Hue Knew?",
      headline: "88",
      caption: "Shared score, from Cold to Hot",
      link: "https://huelet.example/?ref=share",
    });
  });

  it("leaves out the clue, names and user ids", () => {
    const card = JSON.stringify(hueKnewCardContent(result, scale, site));
    for (const secret of ["Sunday pancakes", "user-ana-1234", "user-bo-5678", "62"]) {
      expect(card).not.toContain(secret);
    }
  });

  it("links to the landing page and never to an invite", () => {
    const link = new URL(hueKnewCardContent(result, scale, site)!.link);
    expect(link.pathname).toBe("/");
    expect(link.search).toBe("?ref=share");
  });

  it("returns nothing when nobody has a shared score", () => {
    expect(hueKnewCardContent({ shared: null }, scale, site)).toBeNull();
  });
});

describe("drawShareCard", () => {
  const content = hueKnewCardContent(result, scale, site)!;
  const fonts = { display: "serif", body: "sans-serif" };

  it("draws only the card text and the brand name", () => {
    const { ctx, texts } = fakeContext();
    drawShareCard(ctx, content, fonts);
    expect(texts).toEqual(["huelet", "Hue Knew?", "88", "Shared score, from Cold to Hot", "huelet.example"]);
  });

  it("never draws an image", () => {
    const { ctx, calls } = fakeContext();
    drawShareCard(ctx, content, fonts);
    expect(calls.filter((call) => /image|bitmap|putImageData/i.test(call))).toEqual([]);
  });

  it("wraps a long caption inside the card", () => {
    const { ctx, texts } = fakeContext();
    const caption = "Shared score, from Painfully cold to Unbearably hot";
    drawShareCard(ctx, { ...content, caption }, fonts);
    const lines = texts.slice(3, -1);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join(" ")).toBe(caption);
    for (const line of lines) expect(line.length * 20).toBeLessThanOrEqual(SHARE_CARD_SIZE.width - 72 * 2 - 128);
  });
});
