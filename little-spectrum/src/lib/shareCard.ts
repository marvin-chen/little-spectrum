import { GAMES } from "./games";
import type { HueKnewResult } from "./games/hueKnew";

export type ShareCardContent = {
  eyebrow: string;
  headline: string;
  caption: string;
  link: string;
};

export const SHARE_CARD_SIZE = { width: 1080, height: 1350 };

const PALETTE = {
  canvas: "#f5f1ea",
  panel: "#ffe6dd",
  ink3: "#716b7d",
  ink2: "#5a5566",
  accent: "#e2552f",
  accentInk: "#a0351a",
};

const BRAND_PETALS: Array<[number, number, string]> = [
  [20, 11.5, "#ff7a59"],
  [27.4, 15.8, "#f2a93b"],
  [27.4, 24.2, "#4fb37a"],
  [20, 28.5, "#4f8cff"],
  [12.6, 24.2, "#8b6cf0"],
  [12.6, 15.8, "#f26b8a"],
];

// Copies only the score, so a clue, a name or a user id can never reach a card.
export function hueKnewCardContent(
  result: Pick<HueKnewResult, "shared">,
  scale: { left: string; right: string },
  siteUrl: string,
): ShareCardContent | null {
  if (result.shared === null) return null;
  return {
    eyebrow: GAMES["hue-knew"].name,
    headline: String(result.shared),
    caption: `Shared score, from ${scale.left} to ${scale.right}`,
    link: new URL("/?ref=share", siteUrl).href,
  };
}

// Draws text and shapes only. Never loads or draws an image.
export function drawShareCard(
  ctx: CanvasRenderingContext2D,
  content: ShareCardContent,
  fonts: { display: string; body: string },
) {
  const { width, height } = SHARE_CARD_SIZE;
  const margin = 72;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  ctx.fillStyle = PALETTE.canvas;
  ctx.fillRect(0, 0, width, height);

  const markSize = 72;
  const unit = markSize / 40;
  ctx.globalAlpha = 0.9;
  for (const [x, y, color] of BRAND_PETALS) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(margin + x * unit, margin + y * unit, 7.5 * unit, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.canvas;
  ctx.beginPath();
  ctx.arc(margin + 20 * unit, margin + 20 * unit, 5 * unit, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141221";
  ctx.font = `600 52px ${fonts.display}`;
  ctx.fillText("huelet", margin + markSize + 20, margin + 8);

  const panel = { x: margin, y: 280, w: width - margin * 2, h: 720, r: 56 };
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.moveTo(panel.x + panel.r, panel.y);
  ctx.arcTo(panel.x + panel.w, panel.y, panel.x + panel.w, panel.y + panel.h, panel.r);
  ctx.arcTo(panel.x + panel.w, panel.y + panel.h, panel.x, panel.y + panel.h, panel.r);
  ctx.arcTo(panel.x, panel.y + panel.h, panel.x, panel.y, panel.r);
  ctx.arcTo(panel.x, panel.y, panel.x + panel.w, panel.y, panel.r);
  ctx.closePath();
  ctx.fill();

  const inner = panel.x + 64;
  ctx.fillStyle = PALETTE.accentInk;
  ctx.font = `600 48px ${fonts.display}`;
  ctx.fillText(content.eyebrow, inner, panel.y + 64);

  ctx.fillStyle = PALETTE.accent;
  ctx.font = `700 340px ${fonts.display}`;
  // Cancels the glyph's side bearing so the big number lines up with the text above.
  const bearing = ctx.measureText(content.headline).actualBoundingBoxLeft ?? 0;
  ctx.fillText(content.headline, inner + bearing, panel.y + 140);

  ctx.fillStyle = PALETTE.ink2;
  ctx.font = `500 48px ${fonts.body}`;
  const maxWidth = panel.w - 128;
  let line = "";
  let y = panel.y + 520;
  for (const word of content.caption.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      ctx.fillText(line, inner, y);
      line = word;
      y += 66;
    } else {
      line = next;
    }
  }
  if (line) ctx.fillText(line, inner, y);

  ctx.fillStyle = PALETTE.ink3;
  ctx.font = `500 40px ${fonts.body}`;
  ctx.fillText(new URL(content.link).host, margin, height - margin - 40);
}
