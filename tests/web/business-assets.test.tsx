import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { server } from "../helpers/msw/server";
import {
  asset,
  businessAssets,
  fail,
  pageContent,
  renderConexiones,
  useMetaBackend,
} from "./helpers/meta-connections";

const assets = [
  asset("a1", "ad_account", "Cuenta Uno", { enabled: true }),
  asset("a2", "ad_account", "Cuenta Dos"),
  asset("p1", "page", "Página Norte"),
  asset("p2", "page", "Página Sur"),
  asset("i1", "instagram", "norte_ig", { parentMetaId: "meta_p1" }),
  asset("i2", "instagram", "sur_ig", { parentMetaId: "meta_p2" }),
  asset("x1", "pixel", "Píxel Uno", { parentMetaId: "meta_a1" }),
  asset("x2", "pixel", "Píxel Dos", { parentMetaId: "meta_a2" }),
];

const portfolioUno = { metaId: "biz1", name: "Portfolio Uno" };
const portfolioDos = { metaId: "biz2", name: "Portfolio Dos" };

const portfolioUnoAssets = businessAssets(portfolioUno, [
  { kind: "ad_account", metaId: "meta_a1", name: "Cuenta Uno", assetId: "a1" },
  { kind: "page", metaId: "meta_p1", name: "Página Norte", assetId: "p1" },
  { kind: "page", metaId: "meta_p9", name: "Página Nueva", assetId: null },
]);

function useBusinesses(role: "admin" | "viewer" = "admin") {
  const calls = useMetaBackend(role, assets);
  server.use(
    http.get("/api/w/w1/meta/connections/c1/businesses", () => {
      calls.businesses();
      return HttpResponse.json({ data: [portfolioUno, portfolioDos] });
    }),
    http.get(
      "/api/w/w1/meta/connections/c1/businesses/:businessId/assets",
      ({ params }) => {
        calls.businessAssets(params.businessId);
        return HttpResponse.json(portfolioUnoAssets);
      },
    ),
    http.get("/api/w/w1/meta/pages/:assetId/content", () =>
      HttpResponse.json(pageContent()),
    ),
  );
  return calls;
}

async function openPicker() {
  await renderConexiones();
  fireEvent.click(
    await screen.findByRole("button", { name: "Elegir activos" }),
  );
  await screen.findByRole("group", { name: "Cuentas publicitarias" });
}

const group = (name: string) => screen.getByRole("group", { name });
const portfolioSelect = () =>
  screen.findByRole<HTMLSelectElement>("combobox", {
    name: "Portfolio comercial",
  });

async function choosePortfolio(name: string) {
  const select = await portfolioSelect();
  await waitFor(() => expect(within(select).getByText(name)).toBeTruthy());
  fireEvent.change(select, {
    target: { value: within(select).getByText(name).getAttribute("value") },
  });
}

beforeAll(() => server.enable());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.disable());

describe("Business portfolio selection", () => {
  it("keeps the full picker and makes no business assets request for All portfolios", async () => {
    const calls = useBusinesses();
    await openPicker();

    const select = await portfolioSelect();
    expect(select.selectedOptions[0]?.textContent).toBe("Todos los portfolios");
    expect(within(group("Páginas")).getByText("Página Sur")).toBeTruthy();
    expect(within(group("Píxeles")).getByText("Píxel Dos")).toBeTruthy();
    expect(calls.businessAssets).not.toHaveBeenCalled();
  });

  it("lists the businesses of the connection", async () => {
    useBusinesses();
    await openPicker();

    const select = await portfolioSelect();
    await waitFor(() =>
      expect(
        within(select)
          .getAllByRole("option")
          .map((option) => option.textContent),
      ).toEqual(["Todos los portfolios", "Portfolio Uno", "Portfolio Dos"]),
    );
  });

  it("filters the picker to the business, with its Instagram accounts and pixels", async () => {
    const calls = useBusinesses();
    await openPicker();

    await choosePortfolio("Portfolio Uno");

    await waitFor(() =>
      expect(within(group("Páginas")).queryByText("Página Sur")).toBeNull(),
    );
    expect(calls.businessAssets).toHaveBeenCalledWith("biz1");
    expect(
      within(group("Cuentas publicitarias")).getByText("1 de 1"),
    ).toBeTruthy();
    expect(within(group("Páginas")).getByText("Página Norte")).toBeTruthy();
    expect(within(group("Instagram")).getByText("norte_ig")).toBeTruthy();
    expect(within(group("Píxeles")).getByText("Píxel Uno")).toBeTruthy();
    expect(screen.queryByText("sur_ig")).toBeNull();
    expect(screen.queryByText("Píxel Dos")).toBeNull();
    expect(screen.queryByText("Cuenta Dos")).toBeNull();
  });

  it("lists assets not in the app yet with a hint to refresh", async () => {
    useBusinesses();
    await openPicker();

    await choosePortfolio("Portfolio Uno");

    const section = await screen.findByRole("group", {
      name: "Todavía no están en la app",
    });
    expect(within(section).getByText("Página Nueva")).toBeTruthy();
    expect(within(section).queryByText("Página Norte")).toBeNull();
    expect(screen.getByText(/Tocá Actualizar activos/)).toBeTruthy();
  });

  it("does not claim there are no assets when the portfolio only has missing ones", async () => {
    useBusinesses();
    server.use(
      http.get(
        "/api/w/w1/meta/connections/c1/businesses/:businessId/assets",
        () =>
          HttpResponse.json(
            businessAssets(portfolioUno, [
              {
                kind: "page",
                metaId: "meta_p9",
                name: "Página Nueva",
                assetId: null,
              },
            ]),
          ),
      ),
    );
    await openPicker();

    await choosePortfolio("Portfolio Uno");

    expect(await screen.findByText("Página Nueva")).toBeTruthy();
    expect(screen.queryByText(/Todavía no hay activos/)).toBeNull();
  });

  it("shows a persistent success naming the business and the changed assets", async () => {
    const calls = useBusinesses();
    await openPicker();
    await choosePortfolio("Portfolio Uno");
    await screen.findByText("Página Nueva");

    fireEvent.click(screen.getByRole("checkbox", { name: /Página Norte/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /norte_ig/ }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(calls.patchAssets).toHaveBeenCalledWith({
        changes: [
          { id: "p1", enabled: true },
          { id: "i1", enabled: true },
        ],
      }),
    );
    const status = await screen.findByText(
      "Actualizaste 2 activos del portfolio Portfolio Uno.",
    );
    expect(status.getAttribute("role")).toBe("status");
    expect(screen.queryByRole("button", { name: "Guardar" })).toBeNull();
  });

  it("uses the singular for a single changed asset", async () => {
    useBusinesses();
    await openPicker();
    await choosePortfolio("Portfolio Uno");
    await screen.findByText("Página Nueva");

    fireEvent.click(screen.getByRole("checkbox", { name: /Página Norte/ }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(
      await screen.findByText(
        "Actualizaste 1 activo del portfolio Portfolio Uno.",
      ),
    ).toBeTruthy();
  });

  it("shows an error with retry when the business assets fail", async () => {
    const calls = useBusinesses();
    server.use(
      http.get(
        "/api/w/w1/meta/connections/c1/businesses/:businessId/assets",
        () => fail("META_RATE_LIMITED", 429),
        { once: true },
      ),
    );
    await openPicker();

    await choosePortfolio("Portfolio Uno");

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByText(/Demasiados intentos/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Página Nueva")).toBeTruthy();
    expect(calls.businessAssets).toHaveBeenCalledTimes(1);
  });

  it("keeps the full picker usable when the businesses fail to load", async () => {
    useBusinesses();
    server.use(
      http.get("/api/w/w1/meta/connections/c1/businesses", () =>
        fail("META_ERROR", 502),
      ),
    );
    await openPicker();

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Algo salió mal",
    );
    expect(within(group("Páginas")).getByText("Página Sur")).toBeTruthy();
  });

  it("does not call the admin endpoints for a viewer", async () => {
    const calls = useBusinesses("viewer");
    await renderConexiones();

    await screen.findByText("Mi Negocio SA");
    expect(screen.queryByRole("button", { name: "Elegir activos" })).toBeNull();
    expect(
      screen.queryByRole("combobox", { name: "Portfolio comercial" }),
    ).toBeNull();
    expect(calls.businesses).not.toHaveBeenCalled();
    expect(calls.businessAssets).not.toHaveBeenCalled();
  });
});
