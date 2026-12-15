import type { esAR } from "../../es-AR";
import type { Translated } from "../../shape";

export const membersEn: Translated<(typeof esAR)["members"]> = {
  caption: "Workspace members and invitations",
  colEmail: "Email",
  colName: "Name",
  colRole: "Role",
  colStatus: "Status",
  colActions: "Actions",
  roleOf: "Role of",
  statusActive: "Active",
  statusPending: "Invitation pending",
  statusExpired: "Invitation expired",
  loadError: "We couldn't load the members",
  empty: "No members yet.",
  invite: "Invite",
  inviteTitle: "Invite member",
  inviteEmail: "Email",
  inviteRole: "Role",
  inviteSubmit: "Send invitation",
  rolesHelp: "What each role can do",
  roleDescription: {
    admin: "Manages members, connections and settings, and launches campaigns.",
    editor:
      "Creates and launches campaigns and creatives. Doesn't manage members.",
    viewer: "Only views metrics and campaigns. Can't change anything.",
  },
  remove: "Remove",
  removeTitle: "Remove member",
  removeConsequence: "They lose access to the workspace immediately.",
  revoke: "Revoke",
  revokeTitle: "Revoke invitation",
  revokeConsequence: "The invitation link stops working.",
  transfer: "Transfer ownership",
  transferTitle: "Transfer ownership",
  transferConfirm: "Transfer",
  transferConsequence: "You become an Admin and this person becomes the Owner.",
  receiptNewOwner: "New owner",
  receiptYourRole: "Your role afterwards",
  invited: "Invitation sent",
  inviteEmailFailed:
    "Invitation created. The email couldn't be sent: tell them to sign in with Google at",
  roleChanged: "Role updated",
  removed: "Member removed",
  revoked: "Invitation revoked",
  transferred: "Ownership transferred",
  errorInvitationPending:
    "There's already a pending invitation for that email.",
  errorAlreadyMember: "That email is already a member of the workspace.",
  errorPlanLimit: "Your plan has reached its member limit.",
  errorOwnerCannotLeave:
    "The owner can't be removed. Transfer ownership first.",
  errorCannotChangeOwner:
    "The owner's role can't be changed. Transfer ownership.",
  errorNotAMember: "That person is no longer a member of the workspace.",
};
