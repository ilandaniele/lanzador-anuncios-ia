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
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type { ErrorCode } from "../../src/shared/errors";
import type { Me } from "../../src/shared/schemas/auth";
import type {
  ProductCardDto,
  ProductDto,
} from "../../src/shared/schemas/products";
import { createQueryClient } from "../../src/web/lib/query-client";
import ProductoFormPage from "../../src/web/pages/productos/ProductoFormPage";
import ProductosPage from "../../src/web/pages/productos/ProductosPage";
import { server } from "../helpers/msw/server";

const listItem = (overrides: Partial<ProductCardDto>): ProductCardDto => ({
  id: "p1",
  name: "Zapatillas",
  landingUrl: "https://tienda.example.com/zapatillas",
  headline: "Zapatillas livianas",
  primaryText: "Las mejores zapatillas",
  cta: "SHOP_NOW",
  landingStatus: "ok",
  breakEvenRoas: 1.67,
  archived: false,
  priceMinor: 10000,
  costMinor: 4000,
  currency: "USD",
  profitPerSaleMinor: 6000,
  ...overrides,
});

const products: ProductCardDto[] = [
  listItem({}),
  listItem({
    id: "p2",
    name: "Remera",
    landingStatus: "error",
    breakEvenRoas: null,
    priceMinor: null,
    costMinor: null,
    profitPerSaleMinor: null,
  }),
  listItem({
    id: "p3",
    name: "Gorra",
    landingStatus: "unchecked",
    priceMinor: 5000,
    costMinor: 7000,
    profitPerSaleMinor: -2000,
  }),
];

const productDto = (overrides: Partial<ProductDto> = {}): ProductDto => ({
  ...listItem({}),
  description: null,
  utm: "utm_source=meta",
  priceMinor: 10000,
  costMinor: 4000,
  currency: "USD",
  profitPerSaleMinor: 6000,
  landingHttpStatus: 200,
  landingError: null,
  landingCheckedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

const meAs = (role: Me["workspaces"][number]["role"]): Me => ({
  user: {
    id: "u1",
    email: "ana@example.com",
    name: "Ana",
    isSuperadmin: false,
  },
  workspaces: [
    {
      id: "w1",
      name: "Mi negocio",
      role,
      status: "active",
      billingBlocked: false,
    },
  ],
});

const failWith = (
  code: ErrorCode,
  status: number,
  fields?: Record<string, string>,
) =>
  HttpResponse.json(
    { error: { code, message: code, requestId: "req_1", fields } },
    { status },
  );

function useBackend(role: Me["workspaces"][number]["role"] = "editor") {
  const calls = {
    list: vi.fn(),
    create: vi.fn(),
    patch: vi.fn(),
    archive: vi.fn(),
    duplicate: vi.fn(),
    checkLanding: vi.fn(),
    createDraft: vi.fn(),
  };
  server.use(
    http.get("/api/me", () => HttpResponse.json(meAs(role))),
    http.get("/api/w/w1/products", ({ request }) => {
      const archived = new URL(request.url).searchParams.get("archived");
      calls.list(archived);
      return HttpResponse.json({
        data:
          archived === "true"
            ? [listItem({ id: "p9", name: "Campera", archived: true })]
            : products,
        nextCursor: null,
      });
    }),
    http.get("/api/w/w1/products/:id", () =>
      HttpResponse.json({ product: productDto() }),
    ),
    http.post("/api/w/w1/launches", async ({ request }) => {
      calls.createDraft(await request.json());
      return HttpResponse.json({ launch: { id: "l-new" } }, { status: 201 });
    }),
    http.post("/api/w/w1/products", async ({ request }) => {
      calls.create(await request.json());
      return HttpResponse.json(
        { product: productDto({ id: "p-new" }) },
        { status: 201 },
      );
    }),
    http.patch("/api/w/w1/products/:id", async ({ request }) => {
      calls.patch(await request.json());
      return HttpResponse.json({ product: productDto() });
    }),
    http.post("/api/w/w1/products/:id/archive", async ({ request }) => {
      calls.archive(await request.json());
      return HttpResponse.json({ product: productDto({ archived: true }) });
    }),
    http.post("/api/w/w1/products/:id/duplicate", () => {
      calls.duplicate();
      return HttpResponse.json(
        { product: productDto({ id: "p-copy", name: "Zapatillas (copia)" }) },
        { status: 201 },
      );
    }),
    http.post("/api/w/w1/products/:id/check-landing", () => {
      calls.checkLanding();
      return HttpResponse.json({
        status: "soft_ok",
        httpStatus: 403,
        finalUrl: "https://tienda.example.com/zapatillas",
        ms: 120,
      });
    }),
  );
  return calls;
}

function LauncherStub() {
  const { pathname, search } = useLocation();
  return <p>{`Lanzador ${pathname}${search}`}</p>;
}

function renderAt(path: string) {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/w/:workspaceId/productos" element={<ProductosPage />} />
          <Route
            path="/w/:workspaceId/lanzador/:launchId"
            element={<LauncherStub />}
          />
          <Route
            path="/w/:workspaceId/productos/nuevo"
            element={<ProductoFormPage />}
          />
          <Route
            path="/w/:workspaceId/productos/:productId"
            element={<ProductoFormPage />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const cardOf = (name: string) =>
  screen.getByRole("heading", { name, level: 2 }).closest("li") as HTMLElement;

const fill = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

function fillRequiredCopy() {
  fill(/^Nombre/, "Buzo");
  fill(/^URL de la landing/, "https://tienda.example.com/buzo");
  fill(/^Texto principal/, "Abrigate con estilo");
  fill(/^Título/, "Buzo canguro");
}

beforeAll(() => server.enable());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.disable());

describe("Productos > lista", () => {
  it("shows landing status, price, cost, margin and break-even ROAS per card", async () => {
    useBackend();
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    const shoes = within(cardOf("Zapatillas"));
    expect(shoes.getByText("Verificada")).toBeTruthy();
    expect(shoes.getByText("1,67")).toBeTruthy();
    expect(shoes.getByText(/100,00/)).toBeTruthy();
    expect(shoes.getByText(/40,00/)).toBeTruthy();
    expect(shoes.getByText(/60,00/)).toBeTruthy();
    expect(within(cardOf("Remera")).getByText("Con problemas")).toBeTruthy();
    expect(within(cardOf("Remera")).getAllByText("—")).toHaveLength(4);
    expect(within(cardOf("Gorra")).getByText("Sin probar")).toBeTruthy();
    expect(within(cardOf("Gorra")).getByText(/20,00/).textContent).toMatch(
      /^-/,
    );
  });

  it("offers Usar, Editar, Duplicar and Archivar on every card for editors", async () => {
    useBackend();
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    const shoes = within(cardOf("Zapatillas"));
    expect(shoes.getByRole("button", { name: "Usar Zapatillas" })).toBeTruthy();
    expect(
      shoes
        .getByRole("link", { name: "Editar Zapatillas" })
        .getAttribute("href"),
    ).toBe("/w/w1/productos/p1");
    expect(shoes.getByRole("button", { name: "Duplicar" })).toBeTruthy();
    expect(shoes.getByRole("button", { name: "Archivar" })).toBeTruthy();
  });

  it("creates a draft with the product and its copy, then opens paso 3", async () => {
    const calls = useBackend();
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    fireEvent.click(
      within(cardOf("Zapatillas")).getByRole("button", {
        name: "Usar Zapatillas",
      }),
    );

    await screen.findByText("Lanzador /w/w1/lanzador/l-new?paso=3");
    expect(calls.createDraft).toHaveBeenCalledTimes(1);
    expect(calls.createDraft).toHaveBeenCalledWith({
      draft: {
        productId: "p1",
        copy: {
          primaryText: "Las mejores zapatillas",
          headline: "Zapatillas livianas",
          cta: "SHOP_NOW",
        },
      },
    });
  });

  it("stays on the list and explains when the draft cannot be created", async () => {
    useBackend();
    server.use(
      http.post("/api/w/w1/launches", () => failWith("INTERNAL", 500)),
    );
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    fireEvent.click(
      within(cardOf("Zapatillas")).getByRole("button", {
        name: "Usar Zapatillas",
      }),
    );

    await screen.findByText(/No pudimos crear el lanzamiento/);
    expect(screen.queryByText(/^Lanzador /)).toBeNull();
  });

  it("archives from the card only after the receipt is confirmed", async () => {
    const calls = useBackend();
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    fireEvent.click(
      within(cardOf("Zapatillas")).getByRole("button", { name: "Archivar" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Archivar producto",
    });
    expect(calls.archive).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Archivar" }));

    await waitFor(() =>
      expect(calls.archive).toHaveBeenCalledWith({ archived: true }),
    );
  });

  it("hides Usar for archived products", async () => {
    useBackend();
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    fireEvent.click(screen.getByLabelText("Mostrar archivados"));

    await screen.findByText("Campera");
    expect(screen.queryByRole("button", { name: /^Usar/ })).toBeNull();
    expect(
      within(cardOf("Campera")).getByRole("button", { name: "Desarchivar" }),
    ).toBeTruthy();
  });

  it("hides every action but the name link from viewers", async () => {
    useBackend("viewer");
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    expect(screen.queryByRole("button", { name: /^Usar/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Archivar" })).toBeNull();
    expect(screen.queryByRole("link", { name: /^Editar/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Zapatillas" })).toBeTruthy();
  });

  it("switches to archived products with the toggle", async () => {
    const calls = useBackend();
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    fireEvent.click(screen.getByLabelText("Mostrar archivados"));

    await screen.findByText("Campera");
    expect(calls.list).toHaveBeenLastCalledWith("true");
    expect(screen.queryByText("Zapatillas")).toBeNull();
  });

  it("hides Nuevo producto from viewers", async () => {
    useBackend("viewer");
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    expect(screen.queryByRole("button", { name: "Nuevo producto" })).toBeNull();
  });

  it("opens the new product form from the primary action", async () => {
    useBackend();
    renderAt("/w/w1/productos");
    await screen.findByText("Zapatillas");

    fireEvent.click(
      await screen.findByRole("button", { name: "Nuevo producto" }),
    );

    await screen.findByRole("heading", { name: "Nuevo producto" });
  });
});

describe("Productos > formulario", () => {
  it("updates break-even ROAS and profit per sale live", async () => {
    useBackend();
    renderAt("/w/w1/productos/nuevo");
    const panel = (await screen.findByText("Economía en vivo")).closest(
      "section",
    ) as HTMLElement;
    expect(within(panel).getByText(/Cargá precio y costo/)).toBeTruthy();

    fill(/^Precio/, "100");
    fill(/^Costo/, "40");

    expect(within(panel).getByText("1,67")).toBeTruthy();
    expect(within(panel).getByText(/60,00/)).toBeTruthy();

    fill(/^Costo/, "100");

    expect(within(panel).queryByText("1,67")).toBeNull();
    expect(within(panel).getByText(/costo tiene que ser menor/)).toBeTruthy();
  });

  it("previews the final link with the UTM parameters", async () => {
    useBackend();
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");

    fill(/^URL de la landing/, "https://tienda.example.com/buzo");
    fill(/^Parámetros UTM/, "?utm_source=meta&utm_medium=paid");

    expect(
      screen.getByText(
        "https://tienda.example.com/buzo?utm_source=meta&utm_medium=paid",
      ),
    ).toBeTruthy();
  });

  it("creates a product with nulls for empty optional fields", async () => {
    const calls = useBackend();
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");

    fillRequiredCopy();
    fill(/^Precio/, "100");
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => expect(calls.create).toHaveBeenCalledTimes(1));
    expect(calls.create).toHaveBeenCalledWith({
      name: "Buzo",
      landingUrl: "https://tienda.example.com/buzo",
      primaryText: "Abrigate con estilo",
      headline: "Buzo canguro",
      description: null,
      cta: "SHOP_NOW",
      utm: null,
      priceMinor: 10000,
      costMinor: null,
      currency: "USD",
    });
    await screen.findByRole("heading", { name: "Editar producto" });
  });

  it("shows API field errors on their input and in the summary", async () => {
    useBackend();
    server.use(
      http.post("/api/w/w1/products", () =>
        failWith("VALIDATION", 400, {
          name: "too_small",
          headline: "too_big",
        }),
      ),
    );
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");

    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    const summary = await screen.findByText("Revisá estos campos");
    const alert = summary.closest("[role=alert]") as HTMLElement;
    expect(within(alert).getByText(/Nombre: Completá este campo/)).toBeTruthy();
    expect(within(alert).getByText(/Título: Es demasiado largo/)).toBeTruthy();

    const name = screen.getByLabelText(/^Nombre/);
    expect(name.getAttribute("aria-invalid")).toBe("true");
    const describedBy = name.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy)?.textContent).toContain(
      "Completá este campo con un valor válido.",
    );
  });

  it("explains LANDING_NOT_HTTPS on the landing input", async () => {
    useBackend();
    server.use(
      http.post("/api/w/w1/products", () =>
        failWith("LANDING_NOT_HTTPS", 422, { landingUrl: "not_https" }),
      ),
    );
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");

    fillRequiredCopy();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await screen.findByText("Revisá estos campos");
    expect(screen.getAllByText(/empezar con https/)).toHaveLength(2);
  });

  it("explains NAME_TAKEN on the name input", async () => {
    useBackend();
    server.use(
      http.post("/api/w/w1/products", () => failWith("NAME_TAKEN", 409)),
    );
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");

    fillRequiredCopy();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await screen.findByText("Revisá estos campos");
    expect(
      screen.getAllByText(/Ya tenés un producto con ese nombre/),
    ).toHaveLength(2);
  });

  it("saves changes to an existing product with PATCH", async () => {
    const calls = useBackend();
    renderAt("/w/w1/productos/p1");
    await screen.findByDisplayValue("Zapatillas");

    fill(/^Nombre/, "Zapatillas pro");
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await screen.findByText("Producto guardado");
    expect(calls.patch).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Zapatillas pro", priceMinor: 10000 }),
    );
  });

  it("only allows Probar once the product is saved with its current URL", async () => {
    const calls = useBackend();
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");
    expect(
      screen
        .getByRole("button", { name: "Probar" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    cleanup();

    renderAt("/w/w1/productos/p1");
    await screen.findByDisplayValue("Zapatillas");
    const test = screen.getByRole("button", { name: "Probar" });
    expect(test.getAttribute("aria-disabled")).toBeNull();

    fill(/^URL de la landing/, "https://otra.example.com");
    expect(test.getAttribute("aria-disabled")).toBe("true");
    fill(/^URL de la landing/, "https://tienda.example.com/zapatillas");

    fireEvent.click(test);

    await waitFor(() => expect(calls.checkLanding).toHaveBeenCalledTimes(1));
    await screen.findByText("Verificada con avisos");
  });

  it("explains a landing that points at the app itself", async () => {
    useBackend();
    server.use(
      http.get("/api/w/w1/products/:id", () =>
        HttpResponse.json({
          product: productDto({
            landingStatus: "error",
            landingHttpStatus: null,
            landingError: "app_host",
          }),
        }),
      ),
    );
    renderAt("/w/w1/productos/p1");

    await screen.findByText(/no puede ser la URL de esta app/);
    expect(screen.queryByText(/app_host/)).toBeNull();
  });

  it("archives only after the receipt is confirmed", async () => {
    const calls = useBackend();
    renderAt("/w/w1/productos/p1");
    await screen.findByDisplayValue("Zapatillas");

    fireEvent.click(screen.getByRole("button", { name: "Archivar" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Archivar producto",
    });
    expect(calls.archive).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Archivar" }));

    await screen.findByText("Producto archivado");
    expect(calls.archive).toHaveBeenCalledWith({ archived: true });
  });

  it("duplicates and opens the copy", async () => {
    const calls = useBackend();
    server.use(
      http.get("/api/w/w1/products/p-copy", () =>
        HttpResponse.json({
          product: productDto({ id: "p-copy", name: "Zapatillas (copia)" }),
        }),
      ),
    );
    renderAt("/w/w1/productos/p1");
    await screen.findByDisplayValue("Zapatillas");

    fireEvent.click(screen.getByRole("button", { name: "Duplicar" }));

    await screen.findByDisplayValue("Zapatillas (copia)");
    expect(calls.duplicate).toHaveBeenCalledTimes(1);
  });

  it("hides Duplicar and Archivar from viewers", async () => {
    useBackend("viewer");
    renderAt("/w/w1/productos/p1");
    await screen.findByDisplayValue("Zapatillas");

    expect(screen.queryByRole("button", { name: "Duplicar" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Archivar" })).toBeNull();
  });

  it("shows a not-found state for an unknown product", async () => {
    useBackend();
    server.use(
      http.get("/api/w/w1/products/:id", () => failWith("NOT_FOUND", 404)),
    );
    renderAt("/w/w1/productos/zzz");

    await screen.findByText("No encontramos este producto.");
  });
});

describe("Productos > completar con IA", () => {
  const aiDraft = {
    name: "Buzo canguro",
    primaryText: "Abrigo liviano para todos los días",
    headline: "Buzo canguro de algodón",
    description: "Envío gratis",
    cta: "SHOP_NOW",
  };

  function useDraftBackend(response: () => Response) {
    const draftCall = vi.fn();
    server.use(
      http.post(
        "/api/w/w1/products/draft-from-landing",
        async ({ request }) => {
          draftCall(await request.json());
          return response();
        },
      ),
    );
    return draftCall;
  }

  const aiButton = () =>
    screen.getByRole("button", { name: /Completar con IA/ });

  it("needs a landing URL before asking the AI", async () => {
    useBackend();
    const draftCall = useDraftBackend(() => HttpResponse.json(aiDraft));
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");

    await screen.findByText(/Pegá la URL https de la landing/);
    fireEvent.click(aiButton());

    expect(aiButton().getAttribute("aria-disabled")).toBe("true");
    expect(draftCall).not.toHaveBeenCalled();
  });

  it("fills name and copy from the landing", async () => {
    useBackend();
    const draftCall = useDraftBackend(() => HttpResponse.json(aiDraft));
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");

    fill(/^URL de la landing/, "https://tienda.example.com/buzo");
    fireEvent.click(aiButton());

    await screen.findByText(/revisá los campos antes de guardar/);
    expect(draftCall).toHaveBeenCalledWith({
      landingUrl: "https://tienda.example.com/buzo",
    });
    expect(screen.getByDisplayValue("Buzo canguro")).toBeTruthy();
    expect(screen.getByDisplayValue(aiDraft.primaryText)).toBeTruthy();
    expect(screen.getByDisplayValue(aiDraft.headline)).toBeTruthy();
    expect(
      (screen.getByLabelText(/^URL de la landing/) as HTMLInputElement).value,
    ).toBe("https://tienda.example.com/buzo");
  });

  it("explains an unreadable landing and keeps the fields", async () => {
    useBackend();
    useDraftBackend(() => failWith("LANDING_UNREADABLE", 422));
    renderAt("/w/w1/productos/nuevo");
    await screen.findByText("Economía en vivo");

    fill(/^Nombre/, "Mi buzo");
    fill(/^URL de la landing/, "https://tienda.example.com/buzo");
    fireEvent.click(aiButton());

    await screen.findByText(/No pudimos leer la landing/);
    expect(screen.getByDisplayValue("Mi buzo")).toBeTruthy();
  });

  it("blocks viewers from asking the AI", async () => {
    useBackend("viewer");
    const draftCall = useDraftBackend(() => HttpResponse.json(aiDraft));
    renderAt("/w/w1/productos/p1");
    await screen.findByDisplayValue("Zapatillas");

    await screen.findByText("Tu rol no puede editar productos");
    fireEvent.click(aiButton());

    expect(draftCall).not.toHaveBeenCalled();
  });
});
