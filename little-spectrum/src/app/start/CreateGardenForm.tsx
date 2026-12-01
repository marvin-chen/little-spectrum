"use client";

import { ViewTransition, useActionState, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { GardenScene, type PlacedItem } from "@/components/garden/GardenScene";
import { OnboardingSteps } from "@/components/shell/OnboardingSteps";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import { THEMES, type ThemeKey } from "@/lib/themes";
import { createGardenAction, type CreateGardenState } from "./actions";

const PREVIEW_SPROUT: PlacedItem[] = [{ id: "preview-sprout", itemKey: "sprout", variant: 0, ordinal: 1 }];

type Props = {
  hasGardens?: boolean;
  existingGardens?: ReactNode;
  footer?: ReactNode;
};

export function CreateGardenForm({ hasGardens = false, existingGardens, footer }: Props) {
  const [capacity, setCapacity] = useState<"2" | "8">("2");
  const [theme, setTheme] = useState<ThemeKey>("meadow");
  const [name, setName] = useState("");
  const [state, action, pending] = useActionState<CreateGardenState, FormData>(createGardenAction, {});

  function submit(formData: FormData) {
    let timezone = "UTC";
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {}
    formData.set("timezone", timezone);
    action(formData);
  }

  const placeholder = capacity === "2" ? "Our little patch" : "The Thursday crew";
  const previewName = name.trim() || placeholder;
  const activeTheme = THEMES[theme];
  const slots = capacity === "2" ? 2 : 8;

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start lg:gap-x-12 lg:gap-y-6">
      <div className="anim-rise flex flex-col gap-6 lg:col-start-1">
        <div className="flex flex-col gap-3">
          {!hasGardens ? <OnboardingSteps current={2} step1Href="/welcome?edit=1&next=%2Fstart" /> : null}
          <div>
            <h1 className="font-display text-title-1 font-bold text-ink lg:text-large-title">
              {hasGardens ? "Start another garden" : "Plant a garden"}
            </h1>
            <p className="mt-2 text-callout text-ink-2 lg:text-body">
              A garden is a private space for the people in it. You can invite friends with a link right after.
            </p>
          </div>
        </div>

        <div
          aria-hidden
          className="hidden overflow-hidden rounded-group bg-surface shadow-card ring-1 ring-line lg:block"
        >
          <ViewTransition name="garden-scene" share="morph" default="none">
            <GardenScene
              key={theme}
              theme={theme}
              items={PREVIEW_SPROUT}
              compact
              animate
              className="block h-52 w-full"
            />
          </ViewTransition>
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <div className="min-w-0">
              <p className="truncate font-display text-title-3 font-semibold text-ink">{previewName}</p>
              <p className="text-footnote text-ink-3">
                {activeTheme.name} · {slots === 2 ? "Just us two" : "Up to 8 friends"}
              </p>
            </div>
            <Badge>{slots} spots</Badge>
          </div>
        </div>

        {existingGardens}
      </div>

      <form
        action={submit}
        className="anim-rise flex flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:rounded-group lg:bg-surface lg:p-6 lg:shadow-card lg:ring-1 lg:ring-line"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        <input type="hidden" name="capacity" value={capacity} />
        <input type="hidden" name="theme" value={theme} />

        <div>
          <SegmentedControl
            label="Garden size"
            value={capacity}
            onChange={setCapacity}
            size="lg"
            options={[
              { value: "2", label: "Just us two" },
              { value: "8", label: "A group of friends" },
            ]}
          />
          <p className="mt-2 px-1 text-footnote text-ink-3">
            {capacity === "2"
              ? "Room for two. You can make space for up to eight later."
              : "Up to eight people, including you."}
          </p>
        </div>

        <Field label="Garden name">
          <TextInput
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            required
            placeholder={placeholder}
          />
        </Field>

        <fieldset>
          <legend className="mb-2 px-1 text-footnote font-semibold text-ink-2">Starting theme</legend>
          <div role="radiogroup" aria-label="Starting theme" className="grid grid-cols-2 gap-3">
            {Object.values(THEMES).map((t) => {
              const selected = t.key === theme;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTheme(t.key)}
                  className={cn(
                    "pressable relative overflow-hidden rounded-tile bg-surface text-left shadow-card",
                    selected
                      ? "ring-2 ring-ink ring-offset-2 ring-offset-canvas lg:ring-offset-surface"
                      : "ring-1 ring-line",
                  )}
                >
                  <span
                    aria-hidden
                    className="block h-16"
                    style={{
                      background: `linear-gradient(180deg, ${t.skyTop} 0%, ${t.skyBottom} 55%, ${t.hillFront} 56%, ${t.ground} 100%)`,
                    }}
                  />
                  {selected ? (
                    <span
                      aria-hidden
                      className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-ink text-canvas shadow-card"
                    >
                      <Check className="size-3.5" strokeWidth={2.2} />
                    </span>
                  ) : null}
                  <span className="block px-3 py-2">
                    <span className="block text-callout font-semibold">{t.name}</span>
                    <span className="block text-caption text-ink-3">{t.blurb}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {state.error ? (
          <p role="alert" className="rounded-row bg-danger-soft px-4 py-3 text-callout text-danger">
            {state.error}
          </p>
        ) : null}

        <Button type="submit" size="lg" full loading={pending}>
          Create garden
        </Button>
      </form>

      {footer ? <div className="lg:col-start-1">{footer}</div> : null}
    </div>
  );
}
