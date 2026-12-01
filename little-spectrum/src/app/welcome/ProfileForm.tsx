"use client";

import { useActionState, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { OnboardingSteps } from "@/components/shell/OnboardingSteps";
import { AVATAR_ICON_COMPONENTS, Avatar, AvatarStack } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import { AVATAR_ICONS, parseAvatar, serializeAvatar, type AvatarIcon } from "@/lib/avatars";
import { cn } from "@/lib/cn";
import { COLOR_CLASSES, COLOR_KEYS, COLOR_NAMES, type ColorKey } from "@/lib/colors";
import { saveProfile, type ProfileFormState } from "./actions";

type Props = {
  next: string;
  initialName: string;
  initialAvatar: string;
  submitLabel: string;
  editing?: boolean;
  footer?: ReactNode;
};

const PREVIEW_FRIENDS = [
  { id: "preview-priya", name: "Priya", avatar: "flower:violet" },
  { id: "preview-theo", name: "Theo", avatar: "cat:blue" },
];

export function ProfileForm({ next, initialName, initialAvatar, submitLabel, editing, footer }: Props) {
  const initial = parseAvatar(initialAvatar);
  const [icon, setIcon] = useState<AvatarIcon>(initial.icon);
  const [color, setColor] = useState<ColorKey>(initial.color);
  const [name, setName] = useState(initialName);
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(async (prev, formData) => {
    if (submitLabel === "Save changes") toast.success("Profile updated");
    return saveProfile(prev, formData);
  }, {});
  const avatar = serializeAvatar({ icon, color });
  const previewName = name.trim() || "Jamie";
  const accent = COLOR_CLASSES[color];

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start lg:gap-x-12 lg:gap-y-6">
      <div className="anim-rise flex flex-col gap-6 lg:col-start-1">
        <div className="flex flex-col gap-3">
          {!editing || next === "/start" ? (
            <OnboardingSteps current={1} step2Href={editing && next === "/start" ? "/start" : undefined} />
          ) : null}
          <div>
            <h1 className="font-display text-title-1 font-bold text-ink lg:text-large-title">
              {editing ? "Update your look" : "Who's playing?"}
            </h1>
            <p className="mt-2 text-callout text-ink-2 lg:text-body">
              {editing
                ? "Change the name and avatar your friends see."
                : "Pick a name and an avatar. Your friends will see these in the garden."}
            </p>
          </div>
        </div>

        <div
          aria-hidden
          className="hidden overflow-hidden rounded-group bg-surface shadow-card ring-1 ring-line lg:block"
        >
          <div className={cn("h-16 transition-colors duration-200", accent.soft)} />
          <div className="-mt-8 px-6 pb-6">
            <div className="flex items-end justify-between gap-3">
              <motion.div
                key={avatar}
                initial={{ scale: 0.9, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 460, damping: 28 }}
                className="rounded-full ring-4 ring-surface"
              >
                <Avatar avatar={avatar} name={previewName} size="xl" />
              </motion.div>
              <Badge tone={color}>{COLOR_NAMES[color]}</Badge>
            </div>
            <p className="mt-3 truncate font-display text-title-2 font-bold text-ink">{previewName}</p>
            <p className="text-footnote text-ink-2">How your friends will see you in every round.</p>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <AvatarStack people={[{ id: "preview-you", name: previewName, avatar }, ...PREVIEW_FRIENDS]} size="sm" />
              <span className="text-caption font-semibold text-ink-3">Ready to play</span>
            </div>
          </div>
        </div>
      </div>

      <form
        action={action}
        className="anim-rise flex flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:rounded-group lg:bg-surface lg:p-6 lg:shadow-card lg:ring-1 lg:ring-line"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="avatar" value={avatar} />

        <div className="flex items-center gap-4">
          <motion.div
            key={avatar}
            initial={{ scale: 0.92 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 460, damping: 28 }}
            className="lg:hidden"
          >
            <Avatar avatar={avatar} name={name || "Your avatar"} size="xl" />
          </motion.div>
          <Field label="Display name" className="flex-1">
            <TextInput
              name="displayName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              autoComplete="nickname"
              autoCapitalize="words"
              required
              placeholder="Jamie"
            />
          </Field>
        </div>

        <fieldset>
          <legend className="mb-2 px-1 text-footnote font-semibold text-ink-2">Avatar</legend>
          <div role="radiogroup" aria-label="Avatar icon" className="grid grid-cols-6 gap-2">
            {AVATAR_ICONS.map((key) => {
              const Icon = AVATAR_ICON_COMPONENTS[key];
              const selected = key === icon;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={key}
                  onClick={() => setIcon(key)}
                  className={cn(
                    "pressable flex aspect-square items-center justify-center rounded-control",
                    selected
                      ? `${accent.soft} ${accent.ink} ring-2 ring-ink ring-offset-2 ring-offset-canvas lg:ring-offset-surface`
                      : "bg-surface-2 text-ink-2 ring-1 ring-line-strong hover:text-ink",
                  )}
                >
                  <Icon className="size-6" strokeWidth={1.6} aria-hidden />
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 px-1 text-footnote font-semibold text-ink-2">Color</legend>
          <div role="radiogroup" aria-label="Avatar color" className="flex flex-wrap gap-2">
            {COLOR_KEYS.map((key) => {
              const selected = key === color;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setColor(key)}
                  className={cn(
                    "pressable flex h-10 items-center gap-2 rounded-capsule px-3 text-footnote font-semibold",
                    COLOR_CLASSES[key].soft,
                    COLOR_CLASSES[key].ink,
                    selected && "ring-2 ring-ink ring-offset-2 ring-offset-canvas lg:ring-offset-surface",
                  )}
                >
                  <span className={cn("size-3 rounded-full", COLOR_CLASSES[key].bg)} aria-hidden />
                  {COLOR_NAMES[key]}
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

        <Button type="submit" size="lg" full loading={pending} disabled={!name.trim()}>
          {submitLabel}
        </Button>
      </form>

      {footer ? <div className="lg:col-start-1">{footer}</div> : null}
    </div>
  );
}
