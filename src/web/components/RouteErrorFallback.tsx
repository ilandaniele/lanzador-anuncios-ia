import { useEffect } from "react";
import { useRouteError } from "react-router";
import { t } from "../i18n/text";
import { reportError } from "../lib/report-error";
import { FullPageError } from "./FullPageError";

export function RouteErrorFallback() {
  const error = useRouteError();
  useEffect(() => reportError(error), [error]);

  return (
    <FullPageError
      actionLabel={t("errors.reload")}
      onAction={() => window.location.reload()}
    />
  );
}
