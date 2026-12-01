import type { ReactNode } from "react";

export type KpiHeroItem = {
  label: string;
  value: ReactNode;
  delta?: ReactNode;
};

type KpiHeroProps = {
  title?: string;
  subtitle?: string;
  items: KpiHeroItem[];
};

const COLUMNS_BY_COUNT: Record<number, string> = {
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
};

export function KpiHero({ title, subtitle, items }: KpiHeroProps) {
  return (
    <div className="rounded-lg bg-linear-to-br from-primary to-primary-hover p-5 text-on-primary shadow-sm md:p-6">
      {(title || subtitle) && (
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {title && (
            <p className="text-sm font-semibold uppercase tracking-wide">
              {title}
            </p>
          )}
          {subtitle && <p className="text-sm">{subtitle}</p>}
        </div>
      )}
      <dl
        className={`grid grid-cols-2 gap-x-6 gap-y-5 ${COLUMNS_BY_COUNT[items.length] ?? "lg:grid-cols-4"}`}
      >
        {items.map(({ label, value, delta }) => (
          <div key={label}>
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums lg:text-3xl">
              {value}
            </dd>
            {delta && <dd className="mt-0.5">{delta}</dd>}
          </div>
        ))}
      </dl>
    </div>
  );
}
