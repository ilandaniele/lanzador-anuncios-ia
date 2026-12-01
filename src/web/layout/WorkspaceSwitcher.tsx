import { useLocation, useNavigate, useParams } from "react-router";
import { focusRing } from "../components/classes";
import { Icon } from "../components/Icon";
import { useMe } from "../features/auth/use-me";
import { t } from "../i18n/es-AR";
import { workspacePath } from "./nav-items";

const DEFAULT_SECTION = "hoy";

export function WorkspaceSwitcher() {
  const { workspaceId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const workspaces = useMe().data?.workspaces ?? [];
  const current = workspaces.find(({ id }) => id === workspaceId);
  const section = pathname.split("/")[3] || DEFAULT_SECTION;

  return (
    <div className="flex min-w-0 items-center gap-2">
      <label className="sr-only" htmlFor="workspace-switcher">
        {t("layout.workspace")}
      </label>
      <div className="relative min-w-0">
        <select
          id="workspace-switcher"
          className={`text-ink hover-fine:bg-surface-sunken h-9 w-full max-w-60 min-w-0 cursor-pointer appearance-none truncate rounded-sm bg-transparent py-1 pr-8 pl-2.5 font-semibold transition-colors duration-fast ease-out ${focusRing}`}
          value={workspaceId}
          onChange={(event) =>
            void navigate(workspacePath(event.target.value, section))
          }
        >
          {workspaces.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          className="text-ink-muted pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2"
        />
      </div>
      {current && (
        <span className="bg-primary-soft text-primary hidden shrink-0 rounded-full px-2 py-0.5 text-xs font-medium sm:inline">
          {t(`roles.${current.role}`)}
        </span>
      )}
    </div>
  );
}
