import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router";
import { vi } from "vitest";
import type { ErrorCode } from "../../../src/shared/errors";
import type { Me } from "../../../src/shared/schemas/auth";
import type {
  AssetDto,
  ConnectionDto,
  MetaBusinessAssetsDto,
  PageContentDto,
} from "../../../src/shared/schemas/meta-connections";
import { createQueryClient } from "../../../src/web/lib/query-client";
import ConexionesPage from "../../../src/web/pages/ajustes/ConexionesPage";
import { server } from "../../helpers/msw/server";

type Role = Me["workspaces"][number]["role"];

export const connection: ConnectionDto = {
  id: "c1",
  businessId: "b1",
  businessName: "Mi Negocio SA",
  status: "active",
  scopes: [],
  connectedBy: "u1",
  connectedAt: "2026-01-01T00:00:00.000Z",
  lastErrorCode: null,
  tokenExpiresAt: "2099-01-01T00:00:00.000Z",
  creativeCount: 4,
};

export const asset = (
  id: string,
  kind: AssetDto["kind"],
  name: string,
  { enabled = false, parentMetaId = null as string | null } = {},
): AssetDto => ({
  id,
  kind,
  metaId: `meta_${id}`,
  name,
  parentMetaId,
  currency: null,
  enabled,
  health: {
    accountStatus: null,
    disableReason: null,
    fundingOk: null,
    spendCapPct: null,
    checkedAt: null,
  },
});

export const fail = (code: ErrorCode, status: number) =>
  HttpResponse.json(
    { error: { code, message: code, requestId: "req_1" } },
    { status },
  );

export const pageContent = (
  overrides: Partial<PageContentDto["page"]> = {},
  posts: PageContentDto["posts"] = [],
): PageContentDto => ({
  page: {
    metaId: "meta_p1",
    name: "Página Norte",
    pictureUrl: "https://cdn.example.com/norte.jpg",
    followersCount: 12345,
    ...overrides,
  },
  posts,
});

export const businessAssets = (
  business: { metaId: string; name: string },
  assets: MetaBusinessAssetsDto["assets"],
): MetaBusinessAssetsDto => ({ business, assets });

export function useMetaBackend(
  role: Role,
  assets: AssetDto[],
  connections: ConnectionDto[] = [connection],
) {
  const calls = {
    businesses: vi.fn(),
    businessAssets: vi.fn(),
    pageContent: vi.fn(),
    patchAssets: vi.fn(),
  };
  server.use(
    http.get("/api/me", () =>
      HttpResponse.json({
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
      } satisfies Me),
    ),
    http.get("/api/w/w1/meta/connections", () =>
      HttpResponse.json({ data: connections }),
    ),
    http.get("/api/w/w1/meta/assets", () =>
      HttpResponse.json({ data: assets, nextCursor: null }),
    ),
    http.get("/api/w/w1/google/connection", () =>
      HttpResponse.json({ connected: false, email: null, status: null }),
    ),
    http.patch("/api/w/w1/meta/assets", async ({ request }) => {
      calls.patchAssets(await request.json());
      return HttpResponse.json({ data: [] });
    }),
  );
  return calls;
}

export async function renderConexiones() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={["/w/w1/ajustes/conexiones"]}>
        <Routes>
          <Route
            path="/w/:workspaceId/ajustes/conexiones"
            element={<ConexionesPage />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { name: "Meta" });
}
