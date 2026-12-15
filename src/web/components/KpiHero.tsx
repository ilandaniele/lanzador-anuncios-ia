import type { ReactNode } from "react";
import { labelClass } from "./classes";

export type KpiHeroItem = {
  label: string;
  value: ReactNode;
  delta?: ReactNode;
  detail?: string;
};

type KpiHeroProps = {
  title?: string;
  subtitle?: string;
  lead?: KpiHeroItem;
  items: KpiHeroItem[];
};

const COLUMNS_BY_COUNT: Record<number, string> = {
  3: "sm:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
};

const spanWhenOddOnMobile =
  "max-sm:[&:first-child:nth-last-child(odd)]:col-span-2";

const heroLabelClass = `${labelClass} text-on-hero`;

function HeroFigure({
  item: { label, value, delta, detail },
  valueClass,
}: {
  item: KpiHeroItem;
  valueClass: string;
}) {
  return (
    <div className={spanWhenOddOnMobile}>
      <dt className={heroLabelClass}>{label}</dt>
      <dd className={`mt-1 font-bold tabular-nums ${valueClass}`}>{value}</dd>
      {delta && <dd className="mt-1">{delta}</dd>}
      {detail && <dd className="mt-0.5 text-sm">{detail}</dd>}
    </div>
  );
}

export function KpiHero({ title, subtitle, lead, items }: KpiHeroProps) {
  return (
    <div className="rounded-lg bg-linear-to-br from-hero-from via-hero-via via-60% to-hero-to p-5 text-on-hero shadow-hero md:p-8">
      {(title || subtitle) && (
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {title && <p className={heroLabelClass}>{title}</p>}
          {subtitle && <p className="text-sm">{subtitle}</p>}
        </div>
      )}
      {lead && (
        <dl className="mb-6">
          <HeroFigure
            item={lead}
            valueClass="text-4xl leading-tight tracking-tight md:text-6xl"
          />
        </dl>
      )}
      <dl
        className={`grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6 ${COLUMNS_BY_COUNT[items.length] ?? "lg:grid-cols-4"}`}
      >
        {items.map((item) => (
          <HeroFigure
            key={item.label}
            item={item}
            valueClass="text-lg min-[360px]:text-xl sm:text-2xl lg:text-3xl"
          />
        ))}
      </dl>
    </div>
  );
}
