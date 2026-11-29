import { METRICS, NO_VALUE } from "../metrics/metric-format";
import type { KpiMetric } from "./totals";

export const kpiText = (
  metric: KpiMetric,
  value: number | null,
  currency: string,
) => (value === null ? NO_VALUE : METRICS[metric].format(value, currency));
