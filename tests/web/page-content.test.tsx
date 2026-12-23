import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { PageContentDto } from "../../src/shared/schemas/meta-connections";
import { server } from "../helpers/msw/server";
import {
  asset,
  fail,
  pageContent,
  renderConexiones,
  useMetaBackend,
} from "./helpers/meta-connections";

const norte = asset("p1", "page", "Página Norte");
const sur = asset("p2", "page", "Página Sur", { enabled: true });

const post = (
  overrides: Partial<PageContentDto["posts"][number]> = {},
): PageContentDto["posts"][number] => ({
  id: "post1",
  message: "Oferta de verano con envío gratis",
  createdTime: "2026-03-05T15:00:00.000Z",
  permalinkUrl: "https://www.facebook.com/norte/posts/1",
  pictureUrl: "https://cdn.example.com/post1.jpg",
  ...overrides,
});

function useContent(
  pages = [norte],
  contentByAsset: Record<string, PageContentDto> = {},
  role: "admin" | "viewer" = "admin",
) {
  const calls = useMetaBackend(role, pages);
  server.use(
    http.get("/api/w/w1/meta/pages/:assetId/content", ({ params }) => {
      calls.pageContent(params.assetId);
      return HttpResponse.json(
        contentByAsset[String(params.assetId)] ??
          pageContent({}, [
            post(),
            post({
              id: "post2",
              message: null,
              pictureUrl: null,
              permalinkUrl: null,
            }),
          ]),
      );
    }),
  );
  return calls;
}

const section = () =>
  screen.findByRole("region", { name: "Contenido de la página" });

beforeAll(() => server.enable());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.disable());

describe("Page content", () => {
  it("shows the Page identity and its recent posts", async () => {
    const calls = useContent();
    await renderConexiones();

    const panel = await section();
    expect(
      await within(panel).findByRole("heading", { name: "Página Norte" }),
    ).toBeTruthy();
    expect(within(panel).getByText("Seguidores: 12.345")).toBeTruthy();
    expect(within(panel).getByText("meta_p1")).toBeTruthy();
    const picture = within(panel).getByAltText(
      "Foto de perfil de Página Norte",
    );
    expect(picture.getAttribute("src")).toBe(
      "https://cdn.example.com/norte.jpg",
    );
    expect(calls.pageContent).toHaveBeenCalledWith("p1");
  });

  it("renders each post with a lazy image, clamped text, date and external link", async () => {
    useContent();
    await renderConexiones();

    const panel = await section();
    const image = await within(panel).findByAltText(
      "Imagen de una publicación de Página Norte",
    );
    expect(image.getAttribute("loading")).toBe("lazy");
    expect(
      within(panel).getByText("Oferta de verano con envío gratis"),
    ).toBeTruthy();
    expect(within(panel).getByText("Publicación sin texto")).toBeTruthy();
    expect(within(panel).getAllByText("5 mar 2026")).toHaveLength(2);
    const links = within(panel).getAllByRole("link", {
      name: "Ver en Facebook",
    });
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("href")).toBe(
      "https://www.facebook.com/norte/posts/1",
    );
    expect(links[0]?.getAttribute("target")).toBe("_blank");
    expect(links[0]?.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("tolerates a Page without picture", async () => {
    useContent([norte], {
      p1: pageContent({ pictureUrl: null, followersCount: null }),
    });
    await renderConexiones();

    const panel = await section();
    expect(
      await within(panel).findByRole("heading", { name: "Página Norte" }),
    ).toBeTruthy();
    expect(
      within(panel).queryByAltText("Foto de perfil de Página Norte"),
    ).toBeNull();
    expect(within(panel).getByText("Seguidores no disponibles")).toBeTruthy();
  });

  it("lists only the enabled Pages and preselects the first", async () => {
    const calls = useContent([norte, sur]);
    await renderConexiones();

    const select = await screen.findByRole<HTMLSelectElement>("combobox", {
      name: "Página",
    });
    expect(
      within(select)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Página Sur"]);
    await waitFor(() => expect(calls.pageContent).toHaveBeenCalledWith("p2"));
    expect(calls.pageContent).not.toHaveBeenCalledWith("p1");
  });

  it("uses every Page when none is enabled and fetches the one picked", async () => {
    const calls = useContent([norte, asset("p3", "page", "Página Oeste")], {
      p3: pageContent({ metaId: "meta_p3", name: "Página Oeste" }),
    });
    await renderConexiones();

    const select = await screen.findByRole<HTMLSelectElement>("combobox", {
      name: "Página",
    });
    expect(select.options).toHaveLength(2);
    await screen.findByRole("heading", { name: "Página Norte" });

    fireEvent.change(select, { target: { value: "p3" } });

    expect(
      await screen.findByRole("heading", { name: "Página Oeste" }),
    ).toBeTruthy();
    expect(calls.pageContent).toHaveBeenCalledWith("p3");
  });

  it("shows an empty state when the Page has no posts", async () => {
    useContent([norte], { p1: pageContent() });
    await renderConexiones();

    expect(
      await screen.findByText("Esta página no tiene publicaciones recientes."),
    ).toBeTruthy();
  });

  it("shows an error and retries", async () => {
    const calls = useContent();
    server.use(
      http.get(
        "/api/w/w1/meta/pages/:assetId/content",
        () => fail("META_RATE_LIMITED", 429),
        {
          once: true,
        },
      ),
    );
    await renderConexiones();

    const panel = await section();
    expect((await within(panel).findByRole("alert")).textContent).toContain(
      "Demasiados intentos",
    );
    fireEvent.click(within(panel).getByRole("button", { name: "Reintentar" }));

    expect(
      await within(panel).findByRole("heading", { name: "Página Norte" }),
    ).toBeTruthy();
    expect(calls.pageContent).toHaveBeenCalledTimes(1);
  });

  it("refreshes the content on demand", async () => {
    const calls = useContent();
    await renderConexiones();
    await screen.findByRole("heading", { name: "Página Norte" });

    fireEvent.click(
      screen.getByRole("button", { name: "Actualizar contenido" }),
    );

    await waitFor(() => expect(calls.pageContent).toHaveBeenCalledTimes(2));
  });

  it("hides the section when there are no Pages", async () => {
    useContent([asset("a1", "ad_account", "Cuenta Uno")]);
    await renderConexiones();

    await screen.findByText("Mi Negocio SA");
    await screen.findByText("Todavía no habilitaste cuentas publicitarias.");
    expect(
      screen.queryByRole("region", { name: "Contenido de la página" }),
    ).toBeNull();
  });

  it("is available to viewers", async () => {
    const calls = useContent([norte], {}, "viewer");
    await renderConexiones();

    expect(
      await screen.findByRole("heading", { name: "Página Norte" }),
    ).toBeTruthy();
    expect(calls.pageContent).toHaveBeenCalledWith("p1");
  });
});
