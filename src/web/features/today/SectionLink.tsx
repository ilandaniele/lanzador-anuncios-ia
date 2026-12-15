import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx, focusRing } from "../../components/classes";

export function SectionLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className={cx(
        "shrink-0 rounded-xs text-sm font-semibold text-primary hover-fine:underline",
        focusRing,
      )}
    >
      {children}
    </Link>
  );
}
