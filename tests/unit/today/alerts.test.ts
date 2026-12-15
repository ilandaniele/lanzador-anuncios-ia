import { describe, expect, it } from "vitest";
import { buildAlerts } from "../../../src/api/services/today/alerts";
import type { AccountView } from "../../../src/api/services/today/insights";
import type { TodayRows } from "../../../src/api/repositories/today";

const NOW = Date.parse("2026-03-10T12:00:00.000Z");
const DAY_MS = 86_400_000;

const rows = (overrides: Partial<TodayRows>): TodayRows =>
  ({ connections: [], launchErrors: [], ...overrides }) as TodayRows;

const connection = (overrides: Record<string, unknown>) => ({
  id: "c1",
  businessName: "Tienda",
  status: "active",
  tokenExpiresAt: NOW + DAY_MS,
  ...overrides,
});

const view = (
  accountStatus: number,
  issueStatuses: string[] = [],
): AccountView =>
  ({
    account: { id: "a1", name: "Cuenta Uno" },
    health: { accountStatus },
    issues: issueStatuses.map((effectiveStatus) => ({ effectiveStatus })),
  }) as unknown as AccountView;

const alertsOf = (data: TodayRows, views: AccountView[] = []) =>
  buildAlerts(data, views, NOW).map(({ code, params, text }) => ({
    code,
    params,
    text,
  }));

describe("buildAlerts params", () => {
  it("names a connection that needs a reconnect", () => {
    const data = rows({
      connections: [
        connection({ status: "reconnect_required", businessName: null }),
      ],
    } as Partial<TodayRows>);

    expect(alertsOf(data)).toEqual([
      {
        code: "reconnect_required",
        params: { name: "Meta" },
        text: "Reconectá Meta: la conexión con Meta venció",
      },
    ]);
  });

  it("separates an expiring token from an expired one and sends the date as ISO", () => {
    const data = rows({
      connections: [
        connection({ tokenExpiresAt: NOW + DAY_MS }),
        connection({ id: "c2", tokenExpiresAt: NOW - DAY_MS }),
      ],
    } as Partial<TodayRows>);

    expect(alertsOf(data)).toEqual([
      {
        code: "token_expiring",
        params: { name: "Tienda", date: "2026-03-11T12:00:00.000Z" },
        text: "El acceso de Tienda vence el 2026-03-11",
      },
      {
        code: "token_expired",
        params: { name: "Tienda", date: "2026-03-09T12:00:00.000Z" },
        text: "El acceso de Tienda venció el 2026-03-09",
      },
    ]);
  });

  it("sends the Meta account status as a number", () => {
    expect(alertsOf(rows({}), [view(3)])).toEqual([
      {
        code: "account_problem",
        params: { name: "Cuenta Uno", status: 3 },
        text: "La cuenta Cuenta Uno tiene un pago pendiente con Meta",
      },
    ]);
  });

  it("separates one rejected ad from many", () => {
    const one = alertsOf(rows({}), [view(1, ["DISAPPROVED"])]);
    const many = alertsOf(rows({}), [view(1, ["DISAPPROVED", "DISAPPROVED"])]);

    expect(one[0]).toMatchObject({
      code: "ads_rejected_one",
      params: { count: 1, name: "Cuenta Uno" },
    });
    expect(many[0]).toMatchObject({
      code: "ads_rejected_many",
      params: { count: 2, name: "Cuenta Uno" },
    });
  });

  it("separates a failed launch from one that finished with errors", () => {
    const data = rows({
      launchErrors: [
        { id: "l1", status: "failed", campaignName: "Combo" },
        { id: "l2", status: "verified_with_errors", campaignName: null },
      ],
    } as Partial<TodayRows>);

    expect(alertsOf(data)).toEqual([
      {
        code: "launch_failed",
        params: { name: "Combo" },
        text: "El lanzamiento Combo falló",
      },
      {
        code: "launch_with_errors",
        params: { name: "l2" },
        text: "El lanzamiento l2 terminó con errores",
      },
    ]);
  });
});
