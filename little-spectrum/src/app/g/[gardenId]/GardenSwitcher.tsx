"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown, Plus, Settings } from "lucide-react";
import { Group, RowLink } from "@/components/ui/Card";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import type { GardenSummary } from "@/lib/data/gardens";

type Props = { gardens: GardenSummary[]; currentId: string; variant: "toolbar" | "sidebar" };

export function GardenSwitcher({ gardens, currentId, variant }: Props) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = gardens.find((g) => g.id === currentId);

  useEffect(() => {
    if (variant !== "sidebar" || !open) return;
    function onPointerDown(event: PointerEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [variant, open]);

  const menuContent = (
    <>
      <Group>
        {gardens.map((g) => (
          <Link
            key={g.id}
            href={`/g/${g.id}`}
            onClick={() => setOpen(false)}
            className="pressable flex min-h-[52px] items-center gap-3 px-4 py-3 not-last:border-b not-last:border-line hover:bg-fill"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body text-ink">{g.name}</span>
              <span className="block text-footnote text-ink-3">
                {g.memberCount} of {g.capacity}
              </span>
            </span>
            {g.id === currentId ? <Check className="size-5 text-tint" strokeWidth={1.6} aria-hidden /> : null}
          </Link>
        ))}
      </Group>
      <Group className="mt-3">
        <RowLink
          href="/start"
          icon={<Plus className="size-5 text-ink-2" strokeWidth={1.6} aria-hidden />}
          label="Plant another garden"
        />
        <RowLink
          href={`/g/${currentId}/settings`}
          icon={<Settings className="size-5 text-ink-2" strokeWidth={1.6} aria-hidden />}
          label="Garden settings"
        />
      </Group>
    </>
  );

  if (variant === "sidebar") {
    return (
      <div ref={wrapperRef} className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="pressable glass flex h-11 w-full items-center justify-between rounded-capsule px-3 text-callout font-semibold text-ink"
        >
          <span className="truncate">{current?.name ?? "Gardens"}</span>
          <ChevronsUpDown className="size-[18px] shrink-0" strokeWidth={1.6} aria-hidden />
        </button>
        {open ? (
          <div
            role="menu"
            aria-label="Your gardens"
            className="glass-strong anim-pop absolute bottom-full left-0 z-40 mb-2 w-64 origin-bottom-left rounded-group p-2 shadow-float ring-1 ring-line"
          >
            {menuContent}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Switch garden"
        className={cn(
          "pressable flex size-9 items-center justify-center rounded-capsule font-semibold text-ink hover:bg-fill",
        )}
      >
        <ChevronsUpDown className="size-[18px] shrink-0" strokeWidth={1.6} aria-hidden />
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Your gardens"
        description="Each garden keeps its own members, games, and growth."
      >
        {menuContent}
      </Sheet>
    </>
  );
}
