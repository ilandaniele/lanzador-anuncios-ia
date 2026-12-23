import { Link } from "react-router";
import type { TodayAlertDto } from "../../../shared/schemas/today";
import { buttonClass } from "../../components/Button";
import { serverText } from "../../i18n/server-text";
import { t } from "../../i18n/text";
import { workspacePath } from "../../layout/nav-items";
import { alertAction } from "./alert-actions";

type AlertRowProps = { workspaceId: string; alert: TodayAlertDto };

export function AlertRow({ workspaceId, alert }: AlertRowProps) {
  const { label, section } = alertAction(alert);
  return (
    <>
      <p className="min-w-0 flex-[1_1_16rem] font-medium">
        {serverText(alert)}
      </p>
      <Link
        to={workspacePath(workspaceId, section(alert.objectId))}
        className={buttonClass("secondary")}
      >
        {t(label)}
      </Link>
    </>
  );
}
