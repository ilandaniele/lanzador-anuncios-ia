import { useEffect, useState } from "react";
import { useRouteError } from "react-router";
import { t } from "../i18n/text";
import {
  reloadForNewVersion,
  shouldReloadForNewVersion,
} from "../lib/page-load";
import { reportError } from "../lib/report-error";
import { FullPageError } from "./FullPageError";
import { PageSkeleton } from "./PageSkeleton";

export function RouteErrorFallback() {
  const error = useRouteError();
  const [reloading] = useState(() => shouldReloadForNewVersion(error));

  useEffect(() => {
    if (reloading) reloadForNewVersion();
    else reportError(error);
  }, [error, reloading]);

  if (reloading) return <PageSkeleton />;

  return (
    <FullPageError
      actionLabel={t("errors.reload")}
      onAction={() => window.location.reload()}
    />
  );
}
