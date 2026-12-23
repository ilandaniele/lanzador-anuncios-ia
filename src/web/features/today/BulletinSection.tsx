import { type ReactNode, useId } from "react";
import { cardClass, cx } from "../../components/classes";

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
    <section aria-labelledby={titleId} className={cx(cardClass, className)}>
      <div className="flex items-baseline justify-between gap-3 border-b border-hairline px-5 py-4">
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        {aside}
      </div>
      <div className="px-5 py-3">{children}</div>
    </section>
  );
}
