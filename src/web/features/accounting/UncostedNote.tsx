import { Link } from "react-router";
import { focusRing } from "../../components/classes";
import { t } from "../../i18n/es-AR";
import { workspacePath } from "../../layout/nav-items";

type UncostedNoteProps = { workspaceId: string; count: number };

export function UncostedNote({ workspaceId, count }: UncostedNoteProps) {
  const unit = t(
    count === 1 ? "accounting.uncostedOne" : "accounting.uncostedMany",
  );
  return (
    <p className="max-w-xl text-sm text-ink-muted">
      {count === 1 ? unit : `${count} ${unit}`}{" "}
      <Link
        to={workspacePath(workspaceId, "productos")}
        className={`text-primary underline underline-offset-2 ${focusRing}`}
      >
        {t("accounting.uncostedLink")}
      </Link>
    </p>
  );
}
