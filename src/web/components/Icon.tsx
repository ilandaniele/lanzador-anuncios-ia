import { cx } from "./classes";

const paths = {
  check: "M3.5 8.5l3 3 6-7",
  close: "M4 4l8 8M12 4l-8 8",
  info: "M8 7v4.5M8 4.75v.5",
  alert: "M8 4.5v4M8 11v.5",
  warning: "M8 2.5l6 11H2zM8 6.5v3.5M8 11.75v.25",
  sortUp: "M8 13V3M4.5 6.5L8 3l3.5 3.5",
  sortDown: "M8 3v10M4.5 9.5L8 13l3.5-3.5",
  sortBoth: "M5.5 6L8 3.5 10.5 6M5.5 10L8 12.5 10.5 10",
  pencil: "M10.5 2.5l3 3-8 8H2.5v-3z",
  star: "M8 2l1.8 3.9 4.2.5-3.1 2.9.8 4.2L8 11.4l-3.7 2.1.8-4.2L2 6.4l4.2-.5z",
  grip: "M6 3.5v.01M10 3.5v.01M6 8v.01M10 8v.01M6 12.5v.01M10 12.5v.01",
  chevronDown: "M4.5 6.5L8 10l3.5-3.5",
  refresh: "M13.25 8a5.25 5.25 0 1 1-1.6-3.75L13.25 5.75M13.25 2.5v3.25H10",
  sun: "M8 5.25a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 1 0 0-5.5zM8 1.75v1M8 13.25v1M1.75 8h1M13.25 8h1M3.6 3.6l.7.7M11.7 11.7l.7.7M3.6 12.4l.7-.7M11.7 4.3l.7-.7",
  moon: "M13.25 9.6A5.25 5.25 0 0 1 6.4 2.75a5.25 5.25 0 1 0 6.85 6.85z",
} as const;

const circled = new Set<IconName>(["info", "alert"]);

export type IconName = keyof typeof paths;

type IconProps = {
  name: IconName;
  filled?: boolean;
  className?: string;
};

export function Icon({ name, filled = false, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={name === "grip" ? 2.5 : 1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx(
        "inline-block size-[1em] shrink-0 align-[-0.125em]",
        className,
      )}
    >
      {circled.has(name) && <circle cx="8" cy="8" r="6.25" />}
      <path d={paths[name]} />
    </svg>
  );
}
