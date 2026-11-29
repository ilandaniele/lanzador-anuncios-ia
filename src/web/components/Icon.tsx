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
