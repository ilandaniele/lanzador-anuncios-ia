import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation, useParams } from "react-router";
import { FullPageError } from "../../components/FullPageError";
import { PageSkeleton } from "../../components/PageSkeleton";
import { t } from "../../i18n/text";
import NotFoundPage from "../../pages/not-found/NotFoundPage";
import { Paywall } from "../billing/Paywall";
import { useMe } from "./use-me";

function loginUrl(path: string): string {
  return `/login?next=${encodeURIComponent(path)}`;
}

export function RequireSession() {
  const me = useMe();
  const { pathname, search } = useLocation();

  if (me.isPending) return <PageSkeleton />;
  if (me.isError)
    return (
      <FullPageError
        actionLabel={t("errors.retry")}
        onAction={() => void me.refetch()}
      />
    );
  if (!me.data) return <Navigate replace to={loginUrl(pathname + search)} />;
  return <Outlet />;
}

function Allow({ when, children }: { when: boolean; children: ReactNode }) {
  return when ? children : <NotFoundPage />;
}

export function RequireMembership() {
  const { workspaceId } = useParams();
  const me = useMe().data;
  const member = me?.workspaces.find(({ id }) => id === workspaceId);
  return (
    <Allow when={Boolean(member)}>
      {member?.billingBlocked ? (
        <Paywall workspaceId={member.id} role={member.role} />
      ) : (
        <Outlet />
      )}
    </Allow>
  );
}

export function RequireSuperadmin() {
  const me = useMe().data;
  return (
    <Allow when={Boolean(me?.user.isSuperadmin)}>
      <Outlet />
    </Allow>
  );
}

export function HomeRedirect() {
  const workspaces = useMe().data?.workspaces ?? [];
  const firstWorkspace =
    workspaces.find(({ billingBlocked }) => !billingBlocked) ?? workspaces[0];
  return (
    <Navigate
      replace
      to={firstWorkspace ? `/w/${firstWorkspace.id}/hoy` : "/onboarding"}
    />
  );
}
