import { roas } from "../../../shared/metrics";
import {
  type AccountingLineDto,
  type FixedCost,
  PRORATION_DAYS,
} from "../../../shared/schemas/accounting";
import type { ProductRollup } from "../metrics/by-product";

type Currency = ProductRollup["currency"];

export interface ProductCost {
  costMinor: number | null;
  currency: Currency;
}

export interface PnlInput {
  rollups: ProductRollup[];
  spendByCurrency: Map<Currency, number>;
  productCosts: Map<string, ProductCost>;
  commissionBps: number;
  fixedCosts: FixedCost[];
  days: number;
}

const BPS_DIVISOR = 10_000;

const currenciesOf = ({
  rollups,
  spendByCurrency,
  fixedCosts,
}: PnlInput): Currency[] =>
  [
    ...new Set([
      ...rollups.map(({ currency }) => currency),
      ...spendByCurrency.keys(),
      ...fixedCosts.map(({ currency }) => currency),
    ]),
  ].sort();

function productCostOf(
  rollups: ProductRollup[],
  productCosts: Map<string, ProductCost>,
) {
  let costMinor = 0;
  let purchasesWithoutCost = 0;
  for (const { productId, currency, purchases } of rollups) {
    const product =
      productId === null ? undefined : productCosts.get(productId);
    if (product?.costMinor == null || product.currency !== currency) {
      purchasesWithoutCost += purchases;
    } else {
      costMinor += purchases * product.costMinor;
    }
  }
  return { costMinor, purchasesWithoutCost };
}

function lineOf(currency: Currency, input: PnlInput): AccountingLineDto {
  const rollups = input.rollups.filter(
    (rollup) => rollup.currency === currency,
  );
  const revenueMinor = rollups.reduce(
    (sum, { purchaseValueMinor }) => sum + purchaseValueMinor,
    0,
  );
  const purchases = rollups.reduce((sum, rollup) => sum + rollup.purchases, 0);
  const spendMinor = input.spendByCurrency.get(currency) ?? 0;
  const { costMinor: productCostMinor, purchasesWithoutCost } = productCostOf(
    rollups,
    input.productCosts,
  );
  const commissionMinor = Math.round(
    (revenueMinor * input.commissionBps) / BPS_DIVISOR,
  );
  const monthlyFixedMinor = input.fixedCosts
    .filter((cost) => cost.currency === currency)
    .reduce((sum, { amountMinor }) => sum + amountMinor, 0);
  const fixedCostsMinor = Math.round(
    (monthlyFixedMinor * input.days) / PRORATION_DAYS,
  );
  const profitMinor =
    revenueMinor -
    spendMinor -
    productCostMinor -
    commissionMinor -
    fixedCostsMinor;
  return {
    currency,
    revenueMinor,
    spendMinor,
    productCostMinor,
    commissionMinor,
    fixedCostsMinor,
    profitMinor,
    margin: revenueMinor === 0 ? null : profitMinor / revenueMinor,
    purchases,
    purchasesWithoutCost,
    ticketMinor: purchases === 0 ? null : Math.round(revenueMinor / purchases),
    roas: roas(revenueMinor, spendMinor),
  };
}

export const buildPnl = (input: PnlInput): AccountingLineDto[] =>
  currenciesOf(input).map((currency) => lineOf(currency, input));
