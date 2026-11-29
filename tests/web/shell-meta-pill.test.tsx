import { QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ConnectionDto } from "../../src/shared/schemas/meta-connections";
import { createQueryClient } from "../../src/web/lib/query-client";
import { MetaStatusPill } from "../../src/web/layout/MetaStatusPill";

const DAY_MS = 86_400_000;

const connection = (overrides: Partial<ConnectionDto> = {}): ConnectionDto => ({
  id: "c1",
  businessId: "b1",
  businessName: "Negocio",
  status: "active",
  scopes: [],
  connectedBy: null,
  connectedAt: "2026-01-01T00:00:00.000Z",
  lastErrorCode: null,
  tokenExpiresAt: "2099-01-01T00:00:00.000Z",
  creativeCount: 0,
  ...overrides,
});

const expiringSoon = () =>
  connection({
    id: "c2",
    tokenExpiresAt: new Date(Date.now() + 3 * DAY_MS).toISOString(),
  });

const needsReconnect = () =>
  connection({ id: "c3", status: "reconnect_required" });

function renderPill(connections: ConnectionDto[] | "error") {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      connections === "error"
        ? Response.json({ error: { code: "FORBIDDEN" } }, { status: 403 })
        : Response.json({ data: connections }),
    ),
  );
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <MetaStatusPill workspaceId="w1" />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("MetaStatusPill", () => {
  it("shows a skeleton while connections load", () => {
    const { container } = renderPill([connection()]);

    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it.each([
    ["an active connection", [connection()], "ok"],
    ["a token about to expire", [expiringSoon()], "watch"],
    ["a connection that needs reconnecting", [needsReconnect()], "severe"],
  ] as const)("grades %s as %s", async (_name, connections, grade) => {
    const { container } = renderPill([...connections]);

    await screen.findByRole("link");
    expect(
      container.querySelector("[data-grade]")?.getAttribute("data-grade"),
    ).toBe(grade);
  });

  it("shows the worst status across connections", async () => {
    const { container } = renderPill([
      connection(),
      expiringSoon(),
      needsReconnect(),
    ]);

    await screen.findByRole("link");
    expect(
      container.querySelector("[data-grade]")?.getAttribute("data-grade"),
    ).toBe("severe");
    expect(container.querySelectorAll("[data-grade]")).toHaveLength(1);
  });

  it("names the status for assistive tech and links to connections settings", async () => {
    renderPill([needsReconnect()]);

    const link = await screen.findByRole("link", {
      name: /Estado de Meta/,
    });
    expect(link.getAttribute("href")).toBe("/w/w1/ajustes/conexiones");
  });

  it("offers a muted connect link when there are no connections", async () => {
    const { container } = renderPill([]);

    const link = await screen.findByRole("link", { name: "Conectá Meta" });
    expect(link.getAttribute("href")).toBe("/w/w1/ajustes/conexiones");
    expect(container.querySelector("[data-grade]")).toBeNull();
  });

  it("renders nothing when connections cannot be read", async () => {
    const { container } = renderPill("error");

    await vi.waitFor(() =>
      expect(container.querySelector("[aria-hidden='true']")).toBeNull(),
    );
    expect(screen.queryByRole("link")).toBeNull();
  });
});
