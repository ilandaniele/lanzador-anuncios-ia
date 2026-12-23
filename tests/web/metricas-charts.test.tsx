import { QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { http, HttpResponse } from "msw";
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
import type { AssetDto } from "../../src/shared/schemas/meta-connections";
import type {
  DailyPointDto,
  MetricsResponse,
  ProductSpendDto,
  TopAdDto,
} from "../../src/shared/schemas/metrics";
import { createQueryClient } from "../../src/web/lib/query-client";
import MetricasPage from "../../src/web/pages/metricas/MetricasPage";
import { server } from "../helpers/msw/server";

const account: AssetDto = {
  id: "acc1",
  kind: "ad_account",
  metaId: "act_acc1",
  name: "Cuenta Uruguay",
  parentMetaId: null,
  currency: "USD",
  enabled: true,
  health: {
    accountStatus: 1,
    disableReason: null,
    fundingOk: true,
    spendCapPct: null,
    checkedAt: null,
  },
};

const day = (
  date: string,
  currency: string,
  spendMinor: number,
): DailyPointDto => ({
  date,
  currency,
  spendMinor,
  purchases: 1,
  purchaseValueMinor: spendMinor * 2,
  roas: 2,
});

const productSpend = (
  overrides: Partial<ProductSpendDto>,
): ProductSpendDto => ({
  productId: "p1",
  productName: "Zapatillas",
  currency: "USD",
  spendMinor: 40000,
  purchases: 8,
  purchaseValueMinor: 100000,
  roas: 2.5,
  cpaMinor: 5000,
  ...overrides,
});

const response = (overrides: Partial<MetricsResponse>): MetricsResponse => ({
  data: [],
  totals: [],
  previousTotals: [],
  updatedAt: "2026-11-17T17:35:00.000Z",
  stale: false,
  failedAccounts: [],
  nextCursor: null,
  ...overrides,
});

const topAd = (overrides: Partial<TopAdDto> = {}): TopAdDto => ({
  adId: "ad1",
  name: "Anuncio Uno",
  adAccountId: "acc1",
  currency: "USD",
  storyId: null,
  thumbnailUrl: null,
  spendMinor: 50000,
  roas: 3.2,
  purchases: 14,
  cpaMinor: 3571,
  ...overrides,
});

function useBackend({
  metrics = response({}),
  topAds = [topAd()],
  iframeSrc = "https://www.facebook.com/ads/api/preview_iframe.php?d=abc",
  adCopy = { body: null, title: null },
  role = "viewer",
  analyze = () => HttpResponse.json({}),
}: {
  metrics?: MetricsResponse;
  topAds?: TopAdDto[];
  iframeSrc?: string;
  adCopy?: { body: string | null; title: string | null };
  role?: "viewer" | "editor";
  analyze?: () => Response;
} = {}) {
  const calls = {
    metrics: vi.fn(),
    topAds: vi.fn(),
    preview: vi.fn(),
    analyze: vi.fn(),
  };
  server.use(
    http.get("/api/me", () =>
      HttpResponse.json({
        user: { id: "u1", email: "ana@example.com", name: "Ana" },
        workspaces: [
          {
            id: "w1",
            name: "Mi negocio",
            role,
            status: "active",
            billingBlocked: false,
          },
        ],
      }),
    ),
    http.get("/api/w/w1/meta/assets", () =>
      HttpResponse.json({ data: [account], nextCursor: null }),
    ),
    http.get("/api/w/w1/products", () =>
      HttpResponse.json({ data: [], nextCursor: null }),
    ),
    http.get("/api/w/w1/metrics", ({ request }) => {
      calls.metrics(Object.fromEntries(new URL(request.url).searchParams));
      return HttpResponse.json(metrics);
    }),
    http.get("/api/w/w1/metrics/top-ads", ({ request }) => {
      calls.topAds(Object.fromEntries(new URL(request.url).searchParams));
      return HttpResponse.json({ data: topAds });
    }),
    http.post("/api/w/w1/metrics/top-ads/analyze", async ({ request }) => {
      calls.analyze(await request.json());
      return analyze();
    }),
    http.get("/api/w/w1/meta/ads/:adId/preview", ({ request, params }) => {
      calls.preview({
        adId: params.adId,
        ...Object.fromEntries(new URL(request.url).searchParams),
      });
      return HttpResponse.json({ iframeSrc, ...adCopy });
    }),
  );
  return calls;
}

function renderAt(path: string) {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/w/:workspaceId/metricas" element={<MetricasPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const fillWidth = (bar: HTMLElement) =>
  parseFloat((bar.firstElementChild as HTMLElement).style.width);

beforeAll(() => server.enable());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.disable());

describe("Métricas > Gasto por día", () => {
  it("requests the daily series and product rollup on the first page", async () => {
    const calls = useBackend();
    renderAt("/w/w1/metricas");

    await screen.findByText("Gasto por día");
    expect(calls.metrics.mock.lastCall?.[0]).toMatchObject({
      daily: "true",
      byProduct: "true",
    });
  });

  it("draws bars exactly proportional to the biggest day of each currency", async () => {
    useBackend({
      metrics: response({
        daily: [
          day("2026-11-15", "USD", 10000),
          day("2026-11-16", "USD", 40000),
          day("2026-11-16", "ARS", 500000),
          day("2026-11-17", "ARS", 125000),
        ],
      }),
    });
    renderAt("/w/w1/metricas");

    const usd = await screen.findByRole("region", {
      name: "Gasto por día USD",
    });
    const ars = screen.getByRole("region", { name: "Gasto por día ARS" });
    expect(within(usd).getAllByRole("img").map(fillWidth)).toEqual([25, 100]);
    expect(within(ars).getAllByRole("img").map(fillWidth)).toEqual([100, 25]);
  });

  it("teaches what shows up when there is no daily spend", async () => {
    useBackend({ metrics: response({ daily: [] }) });
    renderAt("/w/w1/metricas");

    expect(
      await screen.findByText(
        "Todavía no hay gasto diario en este rango. Cuando Meta reporte, lo ves acá.",
      ),
    ).toBeTruthy();
  });
});

describe("Métricas > Gasto por producto", () => {
  it("lists products per currency with a Sin producto bucket", async () => {
    useBackend({
      metrics: response({
        products: [
          productSpend({}),
          productSpend({
            productId: null,
            productName: null,
            spendMinor: 10000,
            purchases: 0,
            roas: 0,
            cpaMinor: null,
          }),
          productSpend({
            productId: "p2",
            productName: "Remera",
            currency: "ARS",
            spendMinor: 900000,
          }),
        ],
      }),
    });
    renderAt("/w/w1/metricas");

    const usd = await screen.findByRole("table", {
      name: "Gasto por producto USD",
    });
    const ars = screen.getByRole("table", { name: "Gasto por producto ARS" });
    expect(within(usd).getByRole("row", { name: /Zapatillas/ })).toBeTruthy();
    expect(within(usd).getByRole("row", { name: /Sin producto/ })).toBeTruthy();
    expect(within(usd).queryByText("Remera")).toBeNull();
    expect(within(ars).getByText("Remera")).toBeTruthy();
    expect(within(usd).getAllByRole("img").map(fillWidth)).toEqual([100, 25]);
  });

  it("hides the section when the server omits products", async () => {
    useBackend({ metrics: response({ daily: [] }) });
    renderAt("/w/w1/metricas");

    await screen.findByText(/Todavía no hay gasto diario/);
    expect(screen.queryByText("Gasto por producto")).toBeNull();
  });
});

describe("Métricas > Galería", () => {
  const GALLERY_PATH = "/w/w1/metricas?tab=galeria";

  it("shows spend, ROAS, CPA and purchases in each cell", async () => {
    const calls = useBackend();
    renderAt(GALLERY_PATH);

    const cell = (await screen.findByText("Anuncio Uno")).closest("li")!;
    expect(within(cell).getByText("3,20")).toBeTruthy();
    expect(within(cell).getByText(/500,00/)).toBeTruthy();
    expect(within(cell).getByText(/35,71/)).toBeTruthy();
    expect(within(cell).getByText("Compras 14")).toBeTruthy();
    expect(calls.topAds.mock.lastCall?.[0]).toMatchObject({ limit: "48" });
  });

  it("opens the Meta preview in a sandboxed iframe from the thumbnail", async () => {
    const calls = useBackend();
    renderAt(GALLERY_PATH);

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Ver vista previa de Anuncio Uno",
      }),
    );

    const dialog = await screen.findByRole("dialog");
    const frame = await within(dialog).findByTitle(
      "Vista previa del anuncio en Meta",
    );
    expect(frame.getAttribute("src")).toBe(
      "https://www.facebook.com/ads/api/preview_iframe.php?d=abc",
    );
    expect(frame.getAttribute("sandbox")).toBe(
      "allow-scripts allow-same-origin allow-popups",
    );
    expect(frame.getAttribute("loading")).toBe("lazy");
    expect(calls.preview).toHaveBeenCalledWith({
      adId: "ad1",
      adAccountAssetId: "acc1",
    });

    fireEvent.click(within(dialog).getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("copies the ad text from the preview dialog", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    useBackend({ adCopy: { body: "Texto ganador", title: "Titular" } });
    renderAt(GALLERY_PATH);

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Ver vista previa de Anuncio Uno",
      }),
    );
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(
      await within(dialog).findByRole("button", { name: "Copiar texto" }),
    );

    expect(writeText).toHaveBeenCalledWith("Titular\n\nTexto ganador");
    expect(
      await within(dialog).findByRole("button", { name: "Texto copiado" }),
    ).toBeTruthy();
  });

  it("hides the copy button when the ad has no text", async () => {
    useBackend();
    renderAt(GALLERY_PATH);

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Ver vista previa de Anuncio Uno",
      }),
    );
    const dialog = await screen.findByRole("dialog");
    await within(dialog).findByTitle("Vista previa del anuncio en Meta");
    expect(
      within(dialog).queryByRole("button", { name: "Copiar texto" }),
    ).toBeNull();
  });

  it("does not fetch a preview until a thumbnail is opened", async () => {
    const calls = useBackend();
    renderAt(GALLERY_PATH);

    await screen.findByText("Anuncio Uno");
    expect(calls.preview).not.toHaveBeenCalled();
  });

  it("shows a preview served from business.facebook.com", async () => {
    const iframeSrc =
      "https://business.facebook.com/ads/api/preview_iframe.php?d=abc";
    useBackend({ iframeSrc });
    renderAt(GALLERY_PATH);

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Ver vista previa de Anuncio Uno",
      }),
    );

    const frame = await screen.findByTitle("Vista previa del anuncio en Meta");
    expect(frame.getAttribute("src")).toBe(iframeSrc);
  });

  it("rejects a preview that does not come from facebook.com", async () => {
    useBackend({ iframeSrc: "https://evil.example.com/preview" });
    renderAt(GALLERY_PATH);

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Ver vista previa de Anuncio Uno",
      }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe(
      "Meta devolvió una vista previa que no podemos mostrar.",
    );
    expect(screen.queryByTitle("Vista previa del anuncio en Meta")).toBeNull();
  });

  describe("análisis con IA", () => {
    const analysis = {
      summary: "Los ganadores comparten una oferta clara.",
      patterns: ["Oferta en el primer renglón"],
      recommendations: [
        { adId: "ad1", action: "scale", text: "Subí el presupuesto." },
        { adId: null, action: "test", text: "Probá otro gancho." },
      ],
    };

    it("hides the button from viewers", async () => {
      useBackend();
      renderAt(GALLERY_PATH);

      await screen.findByText("Anuncio Uno");
      expect(
        screen.queryByRole("button", { name: "Analizar con IA" }),
      ).toBeNull();
    });

    it("sends the visible ads and renders summary, patterns and recommendations", async () => {
      const calls = useBackend({
        role: "editor",
        analyze: () => HttpResponse.json(analysis),
      });
      renderAt(GALLERY_PATH);

      fireEvent.click(
        await screen.findByRole("button", { name: "Analizar con IA" }),
      );

      const panel = await screen.findByRole("region", {
        name: "Análisis de los ganadores",
      });
      expect(calls.analyze).toHaveBeenCalledWith({
        range: "last_7d",
        adIds: ["ad1"],
      });
      expect(within(panel).getByText(analysis.summary)).toBeTruthy();
      expect(within(panel).getByText(analysis.patterns[0]!)).toBeTruthy();
      expect(within(panel).getByText("Escalar")).toBeTruthy();
      expect(within(panel).getByText("Anuncio Uno")).toBeTruthy();
      expect(within(panel).getByText("Todo el grupo")).toBeTruthy();

      fireEvent.click(within(panel).getByRole("button", { name: "Cerrar" }));
      await waitFor(() =>
        expect(
          screen.queryByRole("region", { name: "Análisis de los ganadores" }),
        ).toBeNull(),
      );
    });

    it("explains when there are no winners", async () => {
      useBackend({
        role: "editor",
        analyze: () =>
          HttpResponse.json(
            {
              error: {
                code: "NO_WINNERS",
                message: "NO_WINNERS",
                requestId: "r1",
              },
            },
            { status: 422 },
          ),
      });
      renderAt(GALLERY_PATH);

      fireEvent.click(
        await screen.findByRole("button", { name: "Analizar con IA" }),
      );

      expect((await screen.findByRole("alert")).textContent).toMatch(
        /No hay anuncios ganadores para analizar/,
      );
    });
  });
});
