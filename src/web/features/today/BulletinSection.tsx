import { type ReactNode, useId } from "react";

type BulletinSectionProps = {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function BulletinSection({
  title,
  aside,
  children,
  className,
}: BulletinSectionProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-3 border-b border-hairline pb-2">
        <h2
          id={titleId}
          className="text-sm font-semibold uppercase tracking-wide text-ink"
        >
          {title}
        </h2>
        {aside && <div className="text-sm text-ink-muted">{aside}</div>}
      </div>
      <div className="pt-2">{children}</div>
    </section>
  );
}
