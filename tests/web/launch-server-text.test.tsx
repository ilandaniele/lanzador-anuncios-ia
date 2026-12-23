import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ApiError } from "../../src/web/lib/api";

type Language = "es" | "en";

const planLine = {
  code: "CREATIVE_NOT_READY",
  text: "Video uno: El creativo no terminó",
  params: { adName: "Video uno" },
};

async function loadIn(language: Language) {
  localStorage.setItem("language", language);
  vi.resetModules();
  const [{ ApiError }, outcome, row, items] = await Promise.all([
    import("../../src/web/lib/api"),
    import("../../src/web/features/launch/review-outcome"),
    import("../../src/web/features/today/AlertRow"),
    import("../../src/web/features/launch/ProgressItemList"),
  ]);
  localStorage.clear();
  return { ApiError, outcome, row, items };
}

const blockersError = (
  ApiError: typeof import("../../src/web/lib/api").ApiError,
  details?: Record<string, unknown>,
): ApiError =>
  new ApiError({
    status: 422,
    code: "BLOCKERS",
    message: "BLOCKERS",
    requestId: "r1",
    fields: { BUDGET_REQUIRED: "Falta el presupuesto diario" },
    details,
  });

afterEach(cleanup);

describe("launch blockers from a start error", () => {
  it.each([
    ["es", "Video uno: El creativo no terminó"],
    ["en", "Video uno: The creative is not finished"],
  ] as const)(
    "shows the %s text of the blocker lines",
    async (language, text) => {
      const { ApiError, outcome } = await loadIn(language);

      expect(
        outcome.outcomeFromError(
          blockersError(ApiError, { blockers: [planLine, planLine] }),
        ),
      ).toEqual({
        kind: "blockers",
        blockers: [
          { key: "CREATIVE_NOT_READY", text, step: 3 },
          { key: "CREATIVE_NOT_READY", text, step: 3 },
        ],
      });
    },
  );

  it("uses the fields when the error carries no blocker lines", async () => {
    const { ApiError, outcome } = await loadIn("en");

    expect(outcome.outcomeFromError(blockersError(ApiError))).toEqual({
      kind: "blockers",
      blockers: [
        {
          key: "BUDGET_REQUIRED",
          text: "The daily budget is missing",
          step: 4,
        },
      ],
    });
  });
});

describe("server texts on screen", () => {
  it("shows the today alert in English", async () => {
    const { row } = await loadIn("en");

    render(
      <MemoryRouter>
        <row.AlertRow
          workspaceId="w1"
          alert={{
            kind: "launch_failed",
            severity: "error",
            code: "launch_failed",
            text: "El lanzamiento Combo falló",
            params: { name: "Combo" },
            objectId: "l1",
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("The launch Combo failed")).toBeTruthy();
  });

  it("shows the failed item error in English by its code", async () => {
    const { items } = await loadIn("en");

    render(
      <items.ProgressItemList
        items={[
          {
            id: "i1",
            position: 0,
            status: "failed",
            adName: "Video uno",
            error: "El creativo no terminó",
            errorCode: "CREATIVE_NOT_READY",
          },
        ]}
      />,
    );

    expect(screen.getByText("The creative is not finished")).toBeTruthy();
  });
});
