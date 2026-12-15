import type { MouseEvent } from "react";
import { Outlet, useParams } from "react-router";
import { cx } from "../components/classes";
import { AskAiButton } from "../features/chat/AskAiButton";
import { ChatPanel } from "../features/chat/ChatPanel";
import { useChatPanel } from "../features/chat/use-chat-panel";
import { t } from "../i18n/es-AR";
import { BottomNav } from "./BottomNav";
import { BrandMark } from "./BrandMark";
import { LaunchIndicator } from "./LaunchIndicator";
import { MetaStatusPill } from "./MetaStatusPill";
import { TopNav } from "./TopNav";
import { ThemeToggle } from "./ThemeToggle";
import { UserEmail } from "./UserEmail";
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

export default function AppShell() {
  const { workspaceId = "" } = useParams();
  const chat = useChatPanel(workspaceId);

  return (
    <div
      className={cx(
        "bg-paper text-ink min-h-screen overflow-x-clip",
        chat.open && "xl:pr-[400px]",
      )}
    >
      <SkipLink />
      <header className="border-hairline bg-surface sticky top-0 z-30 @container border-b">
        <div className="flex flex-wrap items-center gap-x-3 px-4 md:px-6">
          <div className="flex h-14 min-w-0 flex-1 items-center gap-3 @min-[1650px]:h-16 @min-[1650px]:flex-none">
            <span className="hidden shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight sm:flex">
              <BrandMark />
              {t("layout.brand")}
            </span>
            <WorkspaceSwitcher />
          </div>
          <TopNav />
          <div className="flex shrink-0 items-center gap-2 sm:gap-3 @min-[1650px]:ml-auto">
            <MetaStatusPill workspaceId={workspaceId} />
            <LaunchIndicator workspaceId={workspaceId} />
            {chat.canChat && (
              <AskAiButton workspaceId={workspaceId} onClick={chat.openChat} />
            )}
            <UserEmail />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div
        id={CONTENT_ID}
        tabIndex={-1}
        className="mx-auto max-w-[1388px] px-4 pt-4 pb-[calc(80px+env(safe-area-inset-bottom))] outline-none md:px-6 md:pt-6 md:pb-8"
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
