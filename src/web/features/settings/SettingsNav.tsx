import { useLayoutEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router";
import type { Role } from "../../../shared/constants";
import { cx, focusRing } from "../../components/classes";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";
import { canSeeSection, settingsSections } from "./sections";

type SettingsNavProps = { workspaceId: string; role: Role | undefined };

const linkClass = (isActive: boolean, danger: boolean) =>
  cx(
    "flex h-9 items-center rounded-sm px-3 text-sm whitespace-nowrap transition-colors duration-fast ease-out",
    focusRing,
    isActive && !danger && "bg-primary-soft text-primary font-semibold",
    isActive && danger && "bg-loss-soft text-loss font-semibold",
    !isActive && danger && "text-loss hover-fine:bg-loss-soft",
    !isActive &&
      !danger &&
      "text-ink-muted hover-fine:bg-surface-sunken hover-fine:text-ink",
  );

const centerActiveLink = (nav: HTMLElement) => {
  const link = nav.querySelector('[aria-current="page"]');
  if (!link) return;
  const navBox = nav.getBoundingClientRect();
  const linkBox = link.getBoundingClientRect();
  nav.scrollLeft +=
    linkBox.left + linkBox.width / 2 - (navBox.left + navBox.width / 2);
};

export function SettingsNav({ workspaceId, role }: SettingsNavProps) {
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if (navRef.current) centerActiveLink(navRef.current);
  }, [pathname, role]);

  return (
    <nav
      ref={navRef}
      aria-label={t("settings.navLabel")}
      className="-mx-4 overflow-x-auto px-4 md:-mx-6 md:px-6 lg:mx-0 lg:w-52 lg:shrink-0 lg:overflow-visible lg:px-0"
    >
      <ul className="flex gap-1 lg:flex-col">
        {settingsSections
          .filter((section) => canSeeSection(role, section))
          .map(({ section, label, danger = false }) => (
            <li
              key={section}
              className={cx(
                "shrink-0",
                danger && "lg:border-hairline lg:mt-2 lg:border-t lg:pt-2",
              )}
            >
              <NavLink
                to={workspacePath(workspaceId, `ajustes/${section}`)}
                className={({ isActive }) => linkClass(isActive, danger)}
              >
                {t(label)}
              </NavLink>
            </li>
          ))}
      </ul>
    </nav>
  );
}
