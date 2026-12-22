import "@fontsource-variable/archivo/wdth.css";
import "./styles/tokens.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { meQueryOptions } from "./features/auth/use-me";
import { createQueryClient } from "./lib/query-client";
import { language } from "./i18n/language";
import { applyStoredTheme } from "./layout/use-theme";
import { prefetchLanding } from "./lib/prefetch-landing";
import { installGlobalErrorReporting } from "./lib/report-error";
import { createAppRouter } from "./router";

installGlobalErrorReporting();
document.documentElement.lang = language;
applyStoredTheme();

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

const queryClient = createQueryClient();
void queryClient.prefetchQuery(meQueryOptions);
prefetchLanding(queryClient, window.location.pathname);

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={createAppRouter()} />
    </QueryClientProvider>
  </StrictMode>,
);
