import { type ReactNode, useId } from "react";
import { cardClass } from "../../components/classes";
import { StepBadge } from "../../features/launch/StepBadge";

type StepCardProps = {
  number: number;
  title: string;
  complete: boolean;
  children: ReactNode;
};

export function StepCard({ number, title, complete, children }: StepCardProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cardClass}>
      <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
        <StepBadge number={number} state={complete ? "complete" : "current"} />
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
