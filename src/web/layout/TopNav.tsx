import { useQuery } from "@tanstack/react-query";
import { NavLink, useParams } from "react-router";
import { focusRing } from "../components/classes";
import { todayQueryOptions } from "../features/today/use-today";
import { t } from "../i18n/es-AR";
import { navItems, workspacePath } from "./nav-items";

const BADGE_CAP = 9;

function usePendingCount(workspaceId: string) {
  const today = useQuery({
    ...todayQueryOptions(workspaceId),
    staleTime: 60_000,
  });
  const alerts = today.data?.alerts?.length ?? 0;
  const proposals = today.data?.proposals?.pendingCount ?? 0;
  return alerts + proposals;
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="bg-loss text-on-primary ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs leading-5 font-semibold tabular-nums">
      <span>{count > BADGE_CAP ? `${BADGE_CAP}+` : count}</span>
      <span className="sr-only">{` ${t("nav.pendingLabel")}`}</span>
    </span>
  );
}

export function TopNav() {
  const { workspaceId = "" } = useParams();
  const pending = usePendingCount(workspaceId);

  return (
    <nav
      aria-label={t("nav.primaryLabel")}
      className="order-last hidden w-full min-w-0 md:block @min-[1650px]:order-none @min-[1650px]:w-auto"
    >
      <ul className="-mb-px flex overflow-x-auto">
        {navItems.map(({ section, label }) => (
          <li key={section} className="shrink-0">
            <NavLink
              to={workspacePath(workspaceId, section)}
              className={({ isActive }) =>
                `flex h-12 items-center border-b-[3px] px-3 text-sm font-semibold whitespace-nowrap lg:text-base @min-[1650px]:h-16 transition-colors duration-fast ease-out ${focusRing} ${
                  isActive
                    ? "border-primary text-primary"
                    : "text-ink-muted hover-fine:text-ink hover-fine:border-rule-strong border-transparent"
                }`
              }
            >
              {t(label)}
              {section === "hoy" && <CountBadge count={pending} />}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
