import type { JSX, ReactNode } from "react";

export type TabIconProps = { active?: boolean; className?: string };

function TabSvg({ active, className, children }: TabIconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 1.85 : 1.45}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {children}
    </svg>
  );
}

export function HomeIcon({ active = false, className }: TabIconProps): JSX.Element {
  return (
    <TabSvg active={active} className={className}>
      <path
        d="M4.5 10.3 12 4.4l7.5 5.9V19a1.6 1.6 0 0 1-1.6 1.6H6.1A1.6 1.6 0 0 1 4.5 19v-8.7Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.14 : 0}
      />
      <path d="M9.7 20.6v-3.5a2.3 2.3 0 0 1 4.6 0v3.5" />
    </TabSvg>
  );
}

export function GamesIcon({ active = false, className }: TabIconProps): JSX.Element {
  return (
    <TabSvg active={active} className={className}>
      <path
        d="M11 3.8c.5 4.4 3.1 7 7.5 7.5-4.4.5-7 3.1-7.5 7.5-.5-4.4-3.1-7-7.5-7.5 4.4-.5 7-3.1 7.5-7.5Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.14 : 0}
      />
      <circle cx="19" cy="19" r="1.8" fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.18 : 0} />
    </TabSvg>
  );
}

export function GardenIcon({ active = false, className }: TabIconProps): JSX.Element {
  return (
    <TabSvg active={active} className={className}>
      <path d="M12 20.5V8.5" />
      <path
        d="M12 13.2c.2-3.2 2.2-5.1 5.6-5.1-.2 3.2-2.2 5.1-5.6 5.1Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.14 : 0}
      />
      <path
        d="M12 15.2c-3.4 0-5.4-1.9-5.6-5.1 3.4 0 5.4 1.9 5.6 5.1Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.14 : 0}
      />
      <path d="M7.5 20.5h9" />
    </TabSvg>
  );
}

export function MemoriesIcon({ active = false, className }: TabIconProps): JSX.Element {
  return (
    <TabSvg active={active} className={className}>
      <path d="M7.2 7V6a2 2 0 0 1 2-2h8.8a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2h-1" />
      <rect
        x="3.6"
        y="7.6"
        width="12.8"
        height="12.8"
        rx="2.6"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.14 : 0}
      />
      <path d="m10 17.4-2.7-2.7a1.8 1.8 0 0 1 2.55-2.55l.15.15.15-.15a1.8 1.8 0 0 1 2.55 2.55L10 17.4Z" />
    </TabSvg>
  );
}
