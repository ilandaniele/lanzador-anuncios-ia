import type { esAR } from "../../es-AR";
import type { Translated } from "../../shape";

export const adminEn: Translated<(typeof esAR)["admin"]> = {
  title: "Administration",
  brand: "Admin",
  backToWorkspaces: "Back to my workspaces",
  navLabel: "Administration sections",
  navWorkspaces: "Workspaces",
  navUsage: "Usage",
  navErrors: "Errors",
  caption: "Platform workspaces",
  colName: "Workspace",
  colStatus: "Status",
  colPlan: "Plan",
  colMeta: "Meta",
  colMembers: "Members",
  colLastActivity: "Last used",
  colAiMonth: "AI this month",
  colActions: "Actions",
  neverUsed: "Never used",
  loadError: "We couldn't load the workspaces",
  empty: "No workspaces yet.",
  loadMore: "Load more",
  status: {
    active: "Active",
    disabled: "Suspended",
    deleting: "Being deleted",
  },
  meta: {
    none: "Not connected",
    active: "Connected",
    reconnect_required: "Reconnection pending",
  },
  receiptWorkspace: "Workspace",
  receiptOwner: "Owner",
  receiptStatus: "Status",
  suspend: "Suspend",
  suspendTitle: "Suspend workspace",
  suspendConsequence:
    "Its members lose access until it's reactivated. Nothing changes in Meta.",
  suspended: "Workspace suspended",
  restore: "Restore",
  restoreTitle: "Restore workspace",
  restoreConsequence:
    "The deletion is canceled and the workspace becomes active again.",
  restored: "Workspace restored",
  errorRestoreExpired:
    "More than 7 days have passed since it was deleted. It can no longer be restored.",
  credits: "AI credits",
  creditsTitle: "AI credits",
  creditsDaily: "Daily override (neurons)",
  creditsMonthly: "Monthly override (neurons)",
  creditsHint:
    "Leave the field empty to go back to the plan limit. Both values are saved.",
  creditsInvalid: "Enter a whole number, 0 or more",
  creditsSave: "Save",
  creditsSaved: "AI credits updated",
  inviteBeta: "Invite to beta",
  inviteBetaTitle: "Invite to the beta",
  inviteBetaEmail: "Email",
  inviteBetaNote: "Note (optional)",
  inviteBetaFacebookId: "Numeric Facebook ID (optional)",
  inviteBetaFacebookIdHint: "If you add it, we also add them as a Meta tester.",
  inviteBetaMetaTesterFailed:
    "Invitation created, but Meta rejected the Facebook ID. Try Add Meta tester.",
  inviteBetaSubmit: "Send invitation",
  inviteBetaDone: "Beta invitation sent",
  inviteBetaEmailFailed:
    "Invitation created. The email couldn't be sent: tell them to sign in with Google at",
  errorAlreadyInvited: "That email already has a beta invitation.",
  addMetaTester: "Add Meta tester",
  addMetaTesterTitle: "Add Meta tester",
  addMetaTesterId: "Numeric Facebook ID",
  addMetaTesterHint:
    "They get an invitation they must accept at developers.facebook.com/requests.",
  addMetaTesterSubmit: "Add",
  addMetaTesterDone:
    "Tester added. They must accept at developers.facebook.com/requests",
  errorMetaTesterRejected:
    "Meta rejected that ID. Check that it's the numeric ID of the Facebook account.",
};

export const adminUsageEn: Translated<(typeof esAR)["adminUsage"]> = {
  title: "Platform usage",
  caption: "Usage by workspace",
  month: "Month",
  today: "AI neurons today (global)",
  colName: "Workspace",
  colNeurons: "AI neurons",
  colMetaCalls: "Meta calls",
  loadError: "We couldn't load usage",
  empty: "No usage this month yet.",
};

export const adminErrorsEn: Translated<(typeof esAR)["adminErrors"]> = {
  title: "Errors",
  caption: "Logged errors",
  sourceLabel: "Source",
  allSources: "All",
  source: {
    api: "API",
    workflow: "Workflow",
    cron: "Cron",
    client: "Client",
  },
  colDate: "Date",
  colSource: "Source",
  colRoute: "Route",
  colStatus: "Status",
  colMessage: "Message",
  loadError: "We couldn't load the errors",
  empty: "No errors logged.",
};
