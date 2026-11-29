import type { MouseEvent } from "react";
import { Outlet, useParams } from "react-router";
import { cx } from "../components/classes";
import { AskAiButton } from "../features/chat/AskAiButton";
import { ChatPanel } from "../features/chat/ChatPanel";
import { useChatPanel } from "../features/chat/use-chat-panel";
import { t } from "../i18n/es-AR";
import { BottomNav } from "./BottomNav";
import { LaunchIndicator } from "./LaunchIndicator";
import { MetaStatusPill } from "./MetaStatusPill";
import { Sidebar } from "./Sidebar";
import { THEME_CHOICES, useTheme } from "./use-theme";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

const CONTENT_ID = "contenido";

function SkipLink() {
  const skip = (event: MouseEvent) => {
    event.preventDefault();
    document.getElementById(CONTENT_ID)?.focus();
  };

  return (
    <a
      href={`#${CONTENT_ID}`}
      onClick={skip}
      className="bg-surface text-ink sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:p-2"
    >
      {t("layout.skipToContent")}
    </a>
  );
}

function ThemeSelect() {
  const [choice, setChoice] = useTheme();

  return (
    <div className="hidden sm:block">
      <label className="sr-only" htmlFor="theme-select">
        {t("layout.theme")}
      </label>
      <select
        id="theme-select"
        className="border-hairline bg-surface text-sm rounded-sm border px-2 py-1"
        value={choice}
        onChange={(event) => {
          const next = THEME_CHOICES.find(
            (value) => value === event.target.value,
          );
          if (next) setChoice(next);
        }}
      >
        {THEME_CHOICES.map((value) => (
          <option key={value} value={value}>
            {t(`theme.${value}`)}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function AppShell() {
  const { workspaceId = "" } = useParams();
  const chat = useChatPanel(workspaceId);

  return (
    <div
      className={cx(
        "bg-paper text-ink min-h-screen md:pl-[232px]",
        chat.open && "xl:pr-[400px]",
      )}
    >
      <SkipLink />
      <Sidebar />
      <header className="border-hairline flex h-14 items-center justify-between gap-2 border-b px-4 md:px-6">
        <WorkspaceSwitcher />
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <MetaStatusPill workspaceId={workspaceId} />
          <LaunchIndicator workspaceId={workspaceId} />
          {chat.canChat && (
            <AskAiButton workspaceId={workspaceId} onClick={chat.openChat} />
          )}
          <ThemeSelect />
        </div>
      </header>
      <div
        id={CONTENT_ID}
        tabIndex={-1}
        className="px-4 pt-4 pb-[calc(80px+env(safe-area-inset-bottom))] outline-none md:px-6 md:pt-6 md:pb-8"
      >
        <Outlet />
      </div>
      <BottomNav />
      {chat.canChat && (
        <ChatPanel
          key={workspaceId}
          workspaceId={workspaceId}
          open={chat.open}
          onClose={chat.closeChat}
        />
      )}
    </div>
  );
}
