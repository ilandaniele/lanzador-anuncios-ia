import { useEffect, useState } from "react";
import { NavLink, useParams } from "react-router";
import { focusRing } from "../components/classes";
import { t } from "../i18n/es-AR";
import { bottomItems, moreItems, workspacePath } from "./nav-items";
import type { NavItem } from "./nav-items";

const pressClass =
  "text-sm transition-transform duration-fast ease-out active:scale-[0.97]";

const moreLinkClass = `flex h-12 items-center border-l-[3px] px-4 ${pressClass} ${focusRing}`;

const tabClass = `flex h-full flex-1 items-center justify-center px-1 ${pressClass} ${focusRing}`;

function NavItems({
  items,
  workspaceId,
  onNavigate,
  className,
}: {
  items: NavItem[];
  workspaceId: string;
  onNavigate: () => void;
  className: (isActive: boolean) => string;
}) {
  return items.map(({ section, label }) => (
    <li key={section} className="flex-1">
      <NavLink
        to={workspacePath(workspaceId, section)}
        onClick={onNavigate}
        className={({ isActive }) => className(isActive)}
      >
        {t(label)}
      </NavLink>
    </li>
  ));
}

export function BottomNav() {
  const { workspaceId = "" } = useParams();
  const [moreOpen, setMoreOpen] = useState(false);
  const close = () => setMoreOpen(false);

  useEffect(() => {
    if (!moreOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [moreOpen]);

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 md:hidden">
      {moreOpen && (
        <nav
          id="more-sections"
          aria-label={t("nav.moreLabel")}
          className="border-hairline bg-surface border-t"
        >
          <ul>
            <NavItems
              items={moreItems}
              workspaceId={workspaceId}
              onNavigate={close}
              className={(isActive) =>
                `${moreLinkClass} ${isActive ? "border-primary text-primary font-semibold" : "text-ink-muted hover-fine:text-ink hover-fine:bg-surface-sunken border-transparent"}`
              }
            />
          </ul>
        </nav>
      )}
      <nav
        aria-label={t("nav.mobileLabel")}
        className="border-hairline bg-surface border-t pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="flex h-16">
          <NavItems
            items={bottomItems}
            workspaceId={workspaceId}
            onNavigate={close}
            className={(isActive) =>
              `${tabClass} ${
                isActive ? "text-primary font-semibold" : "text-ink-muted"
              }`
            }
          />
          <li className="flex-1">
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls="more-sections"
              className={`${tabClass} text-ink-muted w-full`}
              onClick={() => setMoreOpen((open) => !open)}
            >
              {t("nav.more")}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
