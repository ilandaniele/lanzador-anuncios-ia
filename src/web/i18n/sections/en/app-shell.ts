import type { esAR } from "../../es-AR";
import type { Translated } from "../../shape";

export const navEn: Translated<(typeof esAR)["nav"]> = {
  hoy: "Today",
  lanzador: "Launcher",
  metricas: "Metrics",
  contabilidad: "Accounting",
  piloto: "Autopilot",
  creativos: "Creatives",
  productos: "Products",
  historial: "History",
  ajustes: "Settings",
  more: "More",
  primaryLabel: "Main navigation",
  mobileLabel: "Mobile navigation",
  moreLabel: "More sections",
  pendingLabel: "pending",
};

export const layoutEn: Translated<(typeof esAR)["layout"]> = {
  skipToContent: "Skip to content",
  brand: "Lanzador",
  workspace: "Workspace",
  themeToDark: "Switch to dark mode",
  themeToLight: "Switch to light mode",
};

export const chatEn: Translated<(typeof esAR)["chat"]> = {
  openLead: "Ask the",
  openShort: "AI",
  panelLabel: "Chat with the AI",
  limits: "It builds drafts. It doesn't launch or change budgets.",
  newConversation: "New conversation",
  close: "Close chat",
  empty:
    "Tell me what you want to launch. For example: “Launch product X at $10 in Argentina”.",
  messages: "Conversation",
  composerLabel: "Message to the AI",
  send: "Send",
  thinking: "The AI is replying",
  draftBadge: "Proposal",
  draftTitle: "Draft ready",
  openDraft: "Open in the launcher",
  rateLimited:
    "You sent too many messages in a row. Try again in a few minutes.",
  sessionClosed: "This conversation reached its limit. Start a new one.",
  failed: "We couldn't send the message. Try again.",
};

export const themeEn: Translated<(typeof esAR)["theme"]> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export const rolesEn: Translated<(typeof esAR)["roles"]> = {
  owner: "Owner",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};
