import type { AccountingLineDto } from "../../../shared/schemas/accounting";
import { formatMoney } from "../../lib/money";
import {
  formatMetric,
  formatPercent,
  NO_VALUE,
} from "../metrics/metric-format";

const PERCENT = 100;

export const formatDeduction = (minor: number, currency: string) =>
  formatMoney(minor === 0 ? 0 : -minor, currency);

export const formatTicket = ({ ticketMinor, currency }: AccountingLineDto) =>
  ticketMinor === null ? NO_VALUE : formatMoney(ticketMinor, currency);

export const formatMargin = ({ margin }: AccountingLineDto) =>
  margin === null
    ? NO_VALUE
    : formatPercent(margin * PERCENT, margin < 0 ? "exceptZero" : "never");

export const formatLineRoas = ({ roas, currency }: AccountingLineDto) =>
  formatMetric("roas", roas, currency);
