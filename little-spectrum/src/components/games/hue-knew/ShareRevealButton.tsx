"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { drawShareCard, hueKnewCardContent, SHARE_CARD_SIZE } from "@/lib/shareCard";

const FILE_NAME = "huelet-hue-knew.png";

type Props = { shared: number | null; left: string; right: string };

export function ShareRevealButton({ shared, left, right }: Props) {
  const [busy, setBusy] = useState(false);
  if (shared === null) return null;

  async function share() {
    setBusy(true);
    try {
      const card = hueKnewCardContent({ shared }, { left, right }, window.location.origin)!;
      await document.fonts.ready;
      const canvas = document.createElement("canvas");
      canvas.width = SHARE_CARD_SIZE.width;
      canvas.height = SHARE_CARD_SIZE.height;
      const css = getComputedStyle(document.documentElement);
      drawShareCard(canvas.getContext("2d")!, card, {
        display: css.getPropertyValue("--font-display-loaded"),
        body: css.getPropertyValue("--font-sans-loaded"),
      });
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Could not draw the card");
      const file = new File([blob], FILE_NAME, { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: card.link });
        return;
      }
      const href = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement("a"), { href, download: FILE_NAME });
      link.click();
      URL.revokeObjectURL(href);
      toast.success("Card saved", { description: "Find it in your downloads and share it anywhere." });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Could not make the card", { description: "Try again in a moment." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant="plain"
      accent="coral"
      size="lg"
      full
      loading={busy}
      icon={<Share2 className="size-4" aria-hidden />}
      onClick={share}
    >
      Share this reveal
    </Button>
  );
}
