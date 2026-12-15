import { beforeAll, describe, expect, it, vi } from "vitest";

type MetricFormat =
  typeof import("../../src/web/features/metrics/metric-format");

describe("percentages in English", () => {
  let format: MetricFormat;

  beforeAll(async () => {
    localStorage.setItem("language", "en");
    vi.resetModules();
    format = await import("../../src/web/features/metrics/metric-format");
    localStorage.clear();
  });

  it("writes the sign next to the number", () => {
    expect(format.formatPercent(6.1)).toBe("+6.1%");
    expect(format.formatPercentPlain(100)).toBe("100%");
    expect(format.formatMetric("ctr", 1.5, "USD")).toBe("1.50%");
  });
});
