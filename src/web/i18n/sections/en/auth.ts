import type { esAR } from "../../es-AR";
import type { Translated } from "../../shape";

export const loginEn: Translated<(typeof esAR)["login"]> = {
  title: "Sign in to Lanzador",
  email: "Email",
  submit: "Email me the link",
  sending: "Sending…",
  hint: "No passwords. We email you a link that expires in 15 minutes.",
  invalidEmail: "Enter a valid email",
  rateLimited: "Try again in a few minutes",
  sentTitle: "Check your email",
  sentBody: "If you have access, a link was sent to",
  resend: "Resend",
  resendIn: "Resend in",
  resendWait: "Wait a moment before resending the link",
  resendReady: "You can resend the link now",
  or: "or",
  google: "Sign in with Google",
  googleFailure: {
    STATE_INVALID: "Your Google session expired. Try again.",
    GOOGLE_DENIED: "You canceled the Google sign-in.",
    TOKEN_EXCHANGE_FAILED:
      "We couldn't validate your Google account. Try again.",
    EMAIL_UNVERIFIED: "Your Google email isn't verified.",
    NOT_ALLOWED:
      "Your account doesn't have beta access yet. Ask for an invitation.",
    INTERNAL: "Something failed. Try again in a while.",
  },
};

export const reviewerEn: Translated<(typeof esAR)["reviewer"]> = {
  title: "Reviewer access",
  code: "Access code",
  submit: "Enter",
  invalidCode: "Invalid code",
};

export const confirmEn: Translated<(typeof esAR)["confirm"]> = {
  title: "Confirm your sign-in",
  enter: "Enter",
  enterAs: "Sign in as",
  entering: "Signing in…",
  expiredTitle: "Link expired",
  expiredBody: "Links last 15 minutes and work once.",
  requestAnother: "Request another",
};

export const invitationEn: Translated<(typeof esAR)["invitation"]> = {
  title: "Invitation",
  body: "You were invited to join a workspace in Lanzador.",
  accept: "Accept invitation",
  accepting: "Accepting…",
  expiredTitle: "Invitation expired",
  expiredBody:
    "The invitation expired or was already used. Ask whoever invited you to send another.",
  emailMismatch:
    "This invitation is for a different email. Sign out and open the link again.",
};

export const onboardingEn: Translated<(typeof esAR)["onboarding"]> = {
  title: "Let's set up your workspace",
  stepperLabel: "Onboarding steps",
  steps: {
    name: "Name",
    connect: "Connect Meta",
    assets: "Choose assets",
    product: "First product",
  },
  nameLabel: "Workspace name",
  nameRequired: "Enter a name",
  createWorkspace: "Create workspace",
  creating: "Creating…",
  errorWorkspaceLimit: "You've reached the maximum number of owned workspaces.",
  connectIntro: "Meta will ask for permission to:",
  permissionRead: "Read your ad accounts, Pages, Instagram and pixels.",
  permissionCreate:
    "Create campaigns, ad sets and ads. They are always created paused.",
  permissionMetrics: "Read your ad spend and results.",
  continue: "Continue",
  skip: "Skip",
  productTitle: "Add your first product",
  productHint: "Optional. You can add it later from Products.",
};
