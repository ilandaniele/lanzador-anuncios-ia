import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { http, HttpResponse } from "msw";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { AuditEntryDto } from "../../src/shared/schemas/audit";
import type { LaunchListItemDto } from "../../src/shared/schemas/launch";
import type { TodayResponse } from "../../src/shared/schemas/today";
import { createQueryClient } from "../../src/web/lib/query-client";
import { useVisiblePolling } from "../../src/web/lib/use-server-polling";
import HoyPage from "../../src/web/pages/hoy/HoyPage";
import { server } from "../helpers/msw/server";
import {
  launchDto,
  progressDto,
  useLaunchBackend,
  useLaunchPost,
  WORKSPACE_ID,
} from "./helpers/launch-progress";
import { ACCOUNT_META_ID, proposalDto, usePilotContext } from "./helpers/pilot";

const TODAY_URL = `/api/w/${WORKSPACE_ID}/today`;
const POLL_MS = 20;
const SETTLE_MS = 120;
const VISIBLE_POLL_MS = 60_000;

const settle = () => new Promise((resolve) => setTimeout(resolve, SETTLE_MS));

function setTabVisibility(state: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });
  document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
}

const pausedLaunch: LaunchListItemDto = {
  id: "l1",
  status: "paused_verified",
  source: "manual",
  productName: "Combo",
  adAccountName: "Cuenta Uno",
  campaignName: "Campaña Combo",
  itemsTotal: 2,
  itemsDone: 2,
  itemsFailed: 0,
  metaCampaignUrl: null,
  createdBy: null,
  createdAt: "2026-01-01T12:00:00.000Z",
};

const activityEntry: AuditEntryDto = {
  id: "au1",
  actorEmail: "ana@example.com",
  origin: "manual",
  action: "meta.status.update",
  objectType: "campaign",
  objectId: "camp9",
  objectName: "Campaña pausada",
  result: "ok",
  detail: null,
  createdAt: "2026-01-01T13:00:00.000Z",
};

const todayDto = (overrides: Partial<TodayResponse> = {}): TodayResponse => ({
  accounts: [
    {
      id: "a1",
      name: "Cuenta Uno",
      metaId: ACCOUNT_META_ID,
      connectionId: "conn1",
      businessName: "Negocio Uno",
      currency: "USD",
      spendTodayMinor: 82000,
      spendYesterdayMinor: 75000,
      purchases: 4,
      purchasesYesterday: 3,
      purchaseValueTodayMinor: 205000,
      purchaseValueYesterdayMinor: 150000,
      roas: 2.5,
      cpaMinor: 20500,
    },
    {
      id: "a2",
      name: "Cuenta Dos",
      metaId: "act_2",
      connectionId: "conn2",
      businessName: null,
      currency: "USD",
      spendTodayMinor: 31000,
      spendYesterdayMinor: 32000,
      purchases: 1,
      purchasesYesterday: 1,
      purchaseValueTodayMinor: 0,
      purchaseValueYesterdayMinor: 30000,
      roas: null,
      cpaMinor: null,
    },
  ],
  alerts: [
    {
      kind: "token_expiring",
      severity: "warn",
      text: "El token vence pronto",
      objectId: "c1",
    },
    {
      kind: "reconnect_required",
      severity: "error",
      text: "Meta pide reconectar",
      objectId: "c1",
    },
  ],
  proposals: {
    pendingCount: 2,
    top: [
      proposalDto({
        id: "pr0",
        ruleType: "scale_winner",
        action: "scale",
        objectName: "Campaña ganadora",
        currentBudgetMinor: 5000,
        proposedBudgetMinor: 6000,
        percent: 20,
      }),
      proposalDto(),
    ],
  },
  launches: [pausedLaunch],
  activity: [activityEntry],
  updatedAt: "2026-01-01T14:32:00.000Z",
  stale: false,
  ...overrides,
});

function useTodayBackend(body: () => TodayResponse = todayDto) {
  const calls = vi.fn();
  usePilotContext();
  server.use(
    http.get(TODAY_URL, () => {
      calls();
      return HttpResponse.json(body());
    }),
  );
  return calls;
}

function renderHoy(client: QueryClient = createQueryClient()) {
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[`/w/${WORKSPACE_ID}/hoy`]}>
        <Routes>
          <Route path="/w/:workspaceId/hoy" element={<HoyPage />} />
          <Route
            path="/w/:workspaceId/ajustes/conexiones"
            element={<h1>Pantalla de conexiones</h1>}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeAll(() => server.enable());
afterEach(() => {
  cleanup();
  server.resetHandlers();
  vi.useRealTimers();
  setTabVisibility("visible");
});
afterAll(() => server.disable());

describe("HoyPage", () => {
  it("shows a skeleton while loading, then the update time", async () => {
    useTodayBackend();
    renderHoy();

    expect(screen.getByText("Cargando")).toBeTruthy();
    expect(await screen.findByText(/Datos de las/)).toBeTruthy();
    expect(screen.queryByText("Cargando")).toBeNull();
  });

  it("opens with a date line and a one-sentence summary", async () => {
    useTodayBackend();
    renderHoy();

    expect(
      await screen.findByText(
        /2 alertas y 2 recomendaciones para revisar\. Gasto en USD sube 5,6 % vs ayer\./,
      ),
    ).toBeTruthy();
    expect(document.querySelector("header time")).not.toBeNull();
  });

  it("shows the KPI strip per currency with deltas against yesterday", async () => {
    useTodayBackend();
    renderHoy();

    const kpis = await screen.findByRole("region", { name: "Estado general" });

    expect(within(kpis).getByText("USD")).toBeTruthy();
    expect(within(kpis).getByText(/1\.130,00/)).toBeTruthy();
    expect(within(kpis).getByText(/sube 5,6 %/)).toBeTruthy();
    expect(within(kpis).getByText(/sube 25 %/)).toBeTruthy();
    expect(within(kpis).getByText(/226,00/)).toBeTruthy();
    expect(within(kpis).getByText(/baja 15,5 %/)).toBeTruthy();
  });

  it("teaches what to expect when there is no spend yet", async () => {
    useTodayBackend(() =>
      todayDto({
        accounts: [
          {
            ...todayDto().accounts[0]!,
            spendTodayMinor: 0,
            spendYesterdayMinor: 0,
          },
        ],
      }),
    );
    renderHoy();

    expect(
      await screen.findByText(
        "Todavía no hay gasto hoy. Cuando Meta reporte, lo ves acá.",
      ),
    ).toBeTruthy();
  });

  it("groups the stations by business and puts the ungrouped last", async () => {
    useTodayBackend();
    renderHoy();

    const stations = await screen.findByRole("region", { name: "Estaciones" });
    const headings = within(stations).getAllByRole("heading", { level: 3 });

    expect(headings.map(({ textContent }) => textContent)).toEqual([
      "Negocio Uno",
      "Sin Business Manager",
    ]);
    const rows = within(stations).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]?.textContent).toContain("Cuenta Uno");
    expect(rows[0]?.textContent).toContain("205,00");
    expect(rows[1]?.textContent).toContain("Cuenta Dos");
  });

  it("orders the to-do list by grade, most urgent first", async () => {
    useTodayBackend();
    renderHoy();

    const actions = await screen.findByRole("region", {
      name: "Qué hacer ahora",
    });
    await within(actions).findByText(/Campaña ganadora/);
    const items = within(actions).getAllByRole("listitem");

    expect(
      items.map((item) =>
        item.querySelector("[data-grade]")?.getAttribute("data-grade"),
      ),
    ).toEqual(["severe", "severe", "watch", "ok"]);
    expect(items[0]?.textContent).toContain("Meta pide reconectar");
    expect(items[1]?.textContent).toContain("Campaña floja");
    expect(items[3]?.textContent).toContain("Campaña ganadora");
  });

  it("sends reconnect to Conexiones", async () => {
    useTodayBackend();
    renderHoy();

    const row = (await screen.findByText("Meta pide reconectar")).closest(
      "li",
    ) as HTMLElement;
    const reconnect = within(row).getByRole("link", {
      name: "Reconectar Meta",
    });
    expect(reconnect.getAttribute("href")).toBe(
      `/w/${WORKSPACE_ID}/ajustes/conexiones`,
    );
    fireEvent.click(reconnect);

    expect(await screen.findByText("Pantalla de conexiones")).toBeTruthy();
  });

  it("explains that nothing is pending when there are no alerts or proposals", async () => {
    useTodayBackend(() =>
      todayDto({ alerts: [], proposals: { pendingCount: 0, top: [] } }),
    );
    renderHoy();

    expect(
      await screen.findByText(
        "Sin alertas ni recomendaciones: el Piloto corre cada mañana.",
      ),
    ).toBeTruthy();
  });

  it("links to Piloto with the pending count", async () => {
    useTodayBackend();
    renderHoy();

    const link = await screen.findByRole("link", {
      name: /Ver todas en Piloto/,
    });

    expect(link.textContent).toContain("(2)");
    expect(link.getAttribute("href")).toBe(`/w/${WORKSPACE_ID}/piloto`);
  });

  it("opens Ver en Meta in a new tab at the object in Ads Manager", async () => {
    useTodayBackend();
    renderHoy();

    const link = await screen.findByRole("link", {
      name: "Ver en Meta Campaña floja",
    });

    expect(link.getAttribute("href")).toBe(
      "https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=1&selected_campaign_ids=camp1",
    );
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("hides Ver en Meta when the account is not in the list", async () => {
    useTodayBackend(() =>
      todayDto({
        proposals: {
          pendingCount: 1,
          top: [proposalDto({ adAccountId: "act_unknown" })],
        },
      }),
    );
    renderHoy();

    await screen.findByRole("button", { name: "Pausar Campaña floja" });

    expect(screen.queryByRole("link", { name: /^Ver en Meta/ })).toBeNull();
  });

  it("lists the recent activity with a link to Historial", async () => {
    useTodayBackend();
    renderHoy();

    const activity = await screen.findByRole("region", {
      name: "Actividad reciente",
    });

    expect(within(activity).getByText(/Campaña pausada/)).toBeTruthy();
    expect(within(activity).getByText("ana@example.com")).toBeTruthy();
    expect(
      within(activity)
        .getByRole("link", { name: "Ver todo" })
        .getAttribute("href"),
    ).toBe(`/w/${WORKSPACE_ID}/historial`);
  });

  it("teaches that every action is logged when there is no activity", async () => {
    useTodayBackend(() => todayDto({ activity: [] }));
    renderHoy();

    expect(
      await screen.findByText(
        "Todavía no hay actividad. Cada acción sobre Meta queda registrada acá.",
      ),
    ).toBeTruthy();
  });

  it("shows the empty state with a link to the launcher", async () => {
    useTodayBackend(() =>
      todayDto({
        accounts: [],
        alerts: [],
        launches: [],
        activity: [],
        proposals: { pendingCount: 0, top: [] },
      }),
    );
    renderHoy();

    const link = await screen.findByRole("link", { name: "Nuevo lanzamiento" });

    expect(link.getAttribute("href")).toBe(`/w/${WORKSPACE_ID}/lanzador`);
  });

  it("shows an error with retry when the request fails", async () => {
    server.use(
      http.get(TODAY_URL, () =>
        HttpResponse.json(
          { error: { code: "FORBIDDEN", message: "no", requestId: "r1" } },
          { status: 403 },
        ),
      ),
    );
    renderHoy();

    expect(await screen.findByText("No pudimos cargar Hoy.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
  });
});

describe("HoyPage > Pausar", () => {
  const approveUrl = `/api/w/${WORKSPACE_ID}/pilot/proposals/pr1/approve`;

  it("opens the confirm dialog first and sends nothing until confirmed", async () => {
    useTodayBackend();
    const approved = vi.fn();
    server.use(
      http.post(approveUrl, async ({ request }) => {
        approved(await request.json());
        return HttpResponse.json({
          proposal: proposalDto({
            status: "executed",
            decidedAt: "2026-01-01T14:35:00.000Z",
          }),
        });
      }),
    );
    renderHoy();

    fireEvent.click(
      await screen.findByRole("button", { name: "Pausar Campaña floja" }),
    );
    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText("Activa → Pausada")).toBeTruthy();
    expect(approved).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Aprobar" }));

    await waitFor(() =>
      expect(approved).toHaveBeenCalledWith({ confirm: true }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("sends nothing when the dialog is cancelled", async () => {
    useTodayBackend();
    const approved = vi.fn();
    server.use(
      http.post(approveUrl, () => {
        approved();
        return HttpResponse.json({});
      }),
    );
    renderHoy();

    fireEvent.click(
      await screen.findByRole("button", { name: "Pausar Campaña floja" }),
    );
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(approved).not.toHaveBeenCalled();
  });

  it("offers Escalar for a winner", async () => {
    useTodayBackend();
    renderHoy();

    expect(
      await screen.findByRole("button", { name: "Escalar Campaña ganadora" }),
    ).toBeTruthy();
  });

  it("hides the action buttons from a viewer", async () => {
    useTodayBackend();
    usePilotContext("viewer");
    renderHoy();

    await screen.findByRole("link", { name: "Ver en Meta Campaña floja" });

    expect(screen.queryByRole("button", { name: /^Pausar/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Escalar/ })).toBeNull();
  });
});

describe("HoyPage > Activar", () => {
  it("shows the receipt with ads and budget, then sends confirm:true", async () => {
    useTodayBackend();
    useLaunchBackend(() => progressDto(), launchDto());
    const activated = useLaunchPost("activate", 202);
    renderHoy();

    fireEvent.click(
      await screen.findByRole("button", { name: "Activar Combo" }),
    );
    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText(/20,00/)).toBeTruthy();
    expect(within(dialog).getByText("Anuncios").nextSibling?.textContent).toBe(
      "2",
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Activar" }));

    await waitFor(() =>
      expect(activated).toHaveBeenCalledWith({ confirm: true }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("offers Activar only on paused launches", async () => {
    useTodayBackend(() =>
      todayDto({
        launches: [{ ...pausedLaunch, status: "active" }],
      }),
    );
    renderHoy();

    await screen.findByRole("region", { name: "Últimos lanzamientos" });

    expect(screen.queryByRole("button", { name: /^Activar/ })).toBeNull();
  });
});

describe("HoyPage > Actualizar", () => {
  it("posts the refresh and disables the button with a countdown", async () => {
    useTodayBackend();
    const refreshed = vi.fn();
    server.use(
      http.post(`/api/w/${WORKSPACE_ID}/metrics/refresh`, () => {
        refreshed();
        return HttpResponse.json({ updatedAt: "2026-01-01T14:40:00.000Z" });
      }),
    );
    renderHoy();

    fireEvent.click(await screen.findByRole("button", { name: "Actualizar" }));

    const waiting = await screen.findByRole("button", {
      name: "Actualizar en 1:00",
    });
    expect(refreshed).toHaveBeenCalledTimes(1);
    expect(waiting.hasAttribute("disabled")).toBe(true);
  });
});

describe("HoyPage > polling", () => {
  it("makes no request on the 60 s tick while the tab is hidden", async () => {
    const calls = useTodayBackend();
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    renderHoy();
    await screen.findByText(/Datos de las/);

    act(() => setTabVisibility("hidden"));
    await vi.advanceTimersByTimeAsync(VISIBLE_POLL_MS * 3);
    expect(calls).toHaveBeenCalledTimes(1);

    act(() => setTabVisibility("visible"));
    await vi.advanceTimersByTimeAsync(VISIBLE_POLL_MS);
    await waitFor(() => expect(calls).toHaveBeenCalledTimes(2));
  });
});

describe("useVisiblePolling", () => {
  const wrapperFor =
    (client: QueryClient) =>
    ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

  function pollWith(client: QueryClient, intervalMs = POLL_MS) {
    const fetcher = vi.fn(async () => "data");
    renderHook(() => useVisiblePolling(["poll"], fetcher, intervalMs), {
      wrapper: wrapperFor(client),
    });
    return fetcher;
  }

  it("refetches on the interval while the tab is visible", async () => {
    const fetcher = pollWith(new QueryClient());

    await waitFor(() => expect(fetcher.mock.calls.length).toBeGreaterThan(2));
  });

  it("makes no request while the tab is hidden", async () => {
    const fetcher = pollWith(new QueryClient());
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));

    act(() => setTabVisibility("hidden"));
    const before = fetcher.mock.calls.length;
    await settle();

    expect(fetcher.mock.calls.length).toBe(before);
  });

  it("refetches when the tab becomes visible again", async () => {
    const fetcher = pollWith(new QueryClient(), VISIBLE_POLL_MS);
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    act(() => setTabVisibility("hidden"));

    act(() => setTabVisibility("visible"));

    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  });
});
