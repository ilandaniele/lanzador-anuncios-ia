import type { ReactNode } from "react";

export function FullPageMessage({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-100 flex-col items-start justify-center gap-4 px-4 py-8 text-md text-ink">
      {children}
    </main>
  );
}
