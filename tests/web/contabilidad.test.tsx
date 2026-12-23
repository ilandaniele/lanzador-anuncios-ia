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
import type {
  AccountingLineDto,
  AccountingResponse,
  AccountingSettingsDto,
} from "../../src/shared/schemas/accounting";
import { formatMoney } from "../../src/web/lib/money";
import { createQueryClient } from "../../src/web/lib/query-client";
import ContabilidadPage from "../../src/web/pages/contabilidad/ContabilidadPage";
import { server } from "../helpers/msw/server";

type Role = "viewer" | "editor" | "admin" | "owner";

const line = (
  overrides: Partial<AccountingLineDto> = {},
): AccountingLineDto => ({
  currency: "USD",
  revenueMinor: 50_200,
  spendMinor: 16_557,
  productCostMinor: 5000,
  commissionMinor: 5020,
  fixedCostsMinor: 700,
  profitMinor: 22_923,
  margin: 0.4566,
  purchases: 5,
  purchasesWithoutCost: 0,
  ticketMinor: 10_040,
  roas: 3.03,
  ...overrides,
});

const accounting = (
  lines: AccountingLineDto[],
  overrides: Partial<AccountingResponse> = {},
): AccountingResponse => ({
  lines,
  days: 7,
  updatedAt: "2026-11-17T10:00:00.000Z",
  stale: false,
  failedAccounts: [],
  ...overrides,
});

const NO_SETTINGS: AccountingSettingsDto = {
  commissionBps: 0,
  fixedCosts: [],
  updatedAt: null,
};

function useBackend({
  role = "admin",
  response = accounting([line()]),
  settings = NO_SETTINGS,
  failPut = false,
}: {
  role?: Role;
  response?: AccountingResponse;
  settings?: AccountingSettingsDto;
  failPut?: boolean;
} = {}) {
  const calls = { accounting: vi.fn(), put: vi.fn() };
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
    http.get("/api/w/w1/accounting", ({ request }) => {
      calls.accounting(new URL(request.url).searchParams.get("range"));
      return HttpResponse.json(response);
    }),
    http.get("/api/w/w1/accounting/settings", () =>
      HttpResponse.json(settings),
    ),
    http.put("/api/w/w1/accounting/settings", async ({ request }) => {
      const body = await request.json();
      calls.put(body);
      if (failPut)
        return HttpResponse.json(
          { error: { code: "VALIDATION", message: "x", requestId: "r1" } },
          { status: 400 },
        );
      return HttpResponse.json({
        ...(body as object),
        updatedAt: "2026-11-18T10:00:00.000Z",
      });
    }),
  );
  return calls;
}

function renderPage() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={["/w/w1/contabilidad"]}>
        <Routes>
          <Route
            path="/w/:workspaceId/contabilidad"
            element={<ContabilidadPage />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const ledgerOf = (currency: string) =>
  screen.getByRole("table", { name: currency });

const rowValue = (table: HTMLElement, label: string) =>
  within(
    within(table).getByRole("rowheader", { name: label }).closest("tr")!,
  ).getByRole("cell").textContent;

beforeAll(() => server.enable());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.disable());

describe("Contabilidad balance", () => {
  it.each([
    ["with a balance", [line()]],
    ["with no balance at all", []],
  ])("names the accounts Meta did not answer for %s", async (_name, lines) => {
    useBackend({
      response: accounting(lines, {
        failedAccounts: [
          {
            adAccountId: "acc1",
            name: "Cuenta Uruguay",
            needsReconnect: false,
          },
        ],
      }),
    });
    renderPage();

    expect(await screen.findByText(/Cuenta Uruguay/)).toBeTruthy();
  });

  it("shows a loading skeleton before the balance arrives", async () => {
    useBackend();
    renderPage();

    expect(screen.getAllByText("Cargando").length).toBeGreaterThan(0);
    await screen.findByRole("table", { name: "USD" });
  });

  it("renders the ledger rows with deductions as negatives", async () => {
    useBackend();
    renderPage();

    const table = await screen.findByRole("table", { name: "USD" });

    expect(rowValue(table, "Ingresos (compras en Meta)")).toBe(
      formatMoney(50_200, "USD"),
    );
    expect(rowValue(table, "Gasto en Meta")).toBe(formatMoney(-16_557, "USD"));
    expect(rowValue(table, "Costo de productos")).toBe(
      formatMoney(-5000, "USD"),
    );
    expect(rowValue(table, "Comisiones")).toBe(formatMoney(-5020, "USD"));
    expect(rowValue(table, "Costos fijos")).toBe(formatMoney(-700, "USD"));
    expect(rowValue(table, "Ganancia")).toBe(formatMoney(22_923, "USD"));
    expect(rowValue(table, "Ticket promedio")).toBe(formatMoney(10_040, "USD"));
    expect(rowValue(table, "ROAS")).toContain("3,03");
  });

  it("never shows a minus sign for a zero deduction", async () => {
    useBackend({ response: accounting([line({ commissionMinor: 0 })]) });
    renderPage();

    const table = await screen.findByRole("table", { name: "USD" });

    expect(rowValue(table, "Comisiones")).toBe(formatMoney(0, "USD"));
  });

  it("keeps each currency in its own ledger and labels a loss", async () => {
    useBackend({
      response: accounting([
        line({ currency: "ARS" }),
        line({
          currency: "USD",
          profitMinor: -300,
          margin: null,
          ticketMinor: null,
          roas: null,
        }),
      ]),
    });
    renderPage();

    await screen.findByRole("table", { name: "ARS" });

    expect(
      within(ledgerOf("ARS")).getByRole("rowheader", { name: "Ganancia" }),
    ).toBeTruthy();
    const usd = ledgerOf("USD");
    expect(rowValue(usd, "Pérdida")).toBe(formatMoney(-300, "USD"));
    expect(rowValue(usd, "Margen")).toBe("—");
    expect(rowValue(usd, "Ticket promedio")).toBe("—");
  });

  it("points to Productos when purchases have no cost", async () => {
    useBackend({
      response: accounting([line({ purchasesWithoutCost: 3 })]),
    });
    renderPage();

    expect(
      await screen.findByText(/3 compras sin costo cargado\./),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Cargá el costo en Productos." })
        .getAttribute("href"),
    ).toBe("/w/w1/productos");
  });

  it("explains where numbers come from when there is no balance yet", async () => {
    useBackend({ response: accounting([]) });
    renderPage();

    expect(
      await screen.findByText(
        /Los ingresos salen de las compras que reporta Meta/,
      ),
    ).toBeTruthy();
  });

  it("asks for another period when the range changes", async () => {
    const calls = useBackend();
    renderPage();
    await screen.findByRole("table", { name: "USD" });

    fireEvent.click(screen.getByRole("radio", { name: "Este mes" }));

    await waitFor(() =>
      expect(calls.accounting).toHaveBeenCalledWith("this_month"),
    );
  });

  it("offers a retry when the balance fails", async () => {
    server.use(
      http.get("/api/me", () => HttpResponse.json(null, { status: 401 })),
      http.get("/api/w/w1/accounting", () =>
        HttpResponse.json(
          { error: { code: "INTERNAL", message: "x", requestId: "r1" } },
          { status: 500 },
        ),
      ),
      http.get("/api/w/w1/accounting/settings", () =>
        HttpResponse.json(NO_SETTINGS),
      ),
    );
    renderPage();

    expect(
      await screen.findByText("No pudimos armar el balance. Probá de nuevo."),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
  });
});

describe("Contabilidad manual costs", () => {
  it("saves the commission as basis points", async () => {
    const calls = useBackend({ role: "admin" });
    renderPage();

    fireEvent.change(
      await screen.findByLabelText("Comisión sobre ingresos (%)"),
      {
        target: { value: "3,50" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Guardar costos" }));

    await waitFor(() =>
      expect(calls.put).toHaveBeenCalledWith({
        commissionBps: 350,
        fixedCosts: [],
      }),
    );
    expect(await screen.findByText("Costos guardados.")).toBeTruthy();
  });

  it("adds and removes fixed costs", async () => {
    const calls = useBackend({
      role: "owner",
      settings: {
        commissionBps: 0,
        fixedCosts: [{ label: "Hosting", amountMinor: 3000, currency: "USD" }],
        updatedAt: "2026-11-01T00:00:00.000Z",
      },
    });
    renderPage();
    await screen.findByDisplayValue("Hosting");

    fireEvent.click(screen.getByRole("button", { name: "Agregar costo fijo" }));
    const labels = screen.getAllByLabelText("Concepto");
    fireEvent.change(labels[1]!, { target: { value: "Contador" } });
    const amounts = screen.getAllByLabelText("Monto por mes");
    fireEvent.change(amounts[1]!, { target: { value: "150" } });
    fireEvent.click(screen.getByRole("button", { name: "Quitar Hosting" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar costos" }));

    await waitFor(() =>
      expect(calls.put).toHaveBeenCalledWith({
        commissionBps: 0,
        fixedCosts: [
          { label: "Contador", amountMinor: 15_000, currency: "ARS" },
        ],
      }),
    );
  });

  it("blocks the save and names the problem when a label is empty", async () => {
    const calls = useBackend({ role: "admin" });
    renderPage();
    await screen.findByLabelText("Comisión sobre ingresos (%)");

    fireEvent.click(screen.getByRole("button", { name: "Agregar costo fijo" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar costos" }));

    expect(await screen.findByText("Poné un nombre al costo.")).toBeTruthy();
    expect(screen.getByText("Ingresá un monto.")).toBeTruthy();
    expect(calls.put).not.toHaveBeenCalled();
  });

  it("rejects a commission above 100 percent", async () => {
    const calls = useBackend({ role: "admin" });
    renderPage();

    fireEvent.change(
      await screen.findByLabelText("Comisión sobre ingresos (%)"),
      {
        target: { value: "100,01" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Guardar costos" }));

    expect(
      await screen.findByText("Ingresá un porcentaje entre 0 y 100."),
    ).toBeTruthy();
    expect(calls.put).not.toHaveBeenCalled();
  });

  it("shows an error when the save fails", async () => {
    useBackend({ role: "admin", failPut: true });
    renderPage();

    fireEvent.change(
      await screen.findByLabelText("Comisión sobre ingresos (%)"),
      {
        target: { value: "2" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Guardar costos" }));

    expect(
      await screen.findByText(
        "No pudimos guardar los costos. Revisá los datos y probá de nuevo.",
      ),
    ).toBeTruthy();
  });

  it.each(["viewer", "editor"] as const)(
    "shows read-only values to a %s",
    async (role) => {
      useBackend({
        role,
        settings: {
          commissionBps: 350,
          fixedCosts: [
            { label: "Hosting", amountMinor: 3000, currency: "USD" },
          ],
          updatedAt: "2026-11-01T00:00:00.000Z",
        },
      });
      renderPage();

      expect(
        await screen.findByText(
          "Solo los administradores pueden editar estos costos.",
        ),
      ).toBeTruthy();
      expect(screen.getByText("Hosting")).toBeTruthy();
      expect(screen.getByText("3,50 %")).toBeTruthy();
      expect(screen.queryByLabelText("Comisión sobre ingresos (%)")).toBeNull();
      expect(
        screen.queryByRole("button", { name: "Guardar costos" }),
      ).toBeNull();
    },
  );

  it("teaches what to load when there are no fixed costs yet", async () => {
    useBackend({ role: "viewer" });
    renderPage();

    expect(
      await screen.findByText(/Todavía no cargaste costos fijos/),
    ).toBeTruthy();
  });
});
