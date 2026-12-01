import { useLocation, useNavigate, useParams } from "react-router";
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
    <div className="flex min-w-0 flex-1 flex-col">
      <label className="sr-only" htmlFor="workspace-switcher">
        {t("layout.workspace")}
      </label>
      <select
        id="workspace-switcher"
        className="border-rule bg-surface w-full max-w-60 truncate rounded-sm border px-2 py-1 font-semibold"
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
      {current && (
        <span className="text-ink-muted hidden text-sm sm:inline">
          {t(`roles.${current.role}`)}
        </span>
      )}
    </div>
  );
}
