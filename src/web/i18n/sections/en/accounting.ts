import type { accountingText } from "../accounting";
import type { Translated } from "../../shape";

export const accountingTextEn: Translated<typeof accountingText> = {
  title: "Accounting",
  range: "Period",
  loadError: "We couldn't build the balance. Try again.",
  stale:
    "We're showing the latest data saved from Meta. It may be slightly out of date.",
  empty:
    "There's no balance to build yet. Revenue comes from the purchases Meta reports, and you enter the costs below.",
  daysOne: "1 day of balance",
  daysMany: "days of balance",
  ledger: {
    revenue: "Revenue (purchases in Meta)",
    spend: "Spend in Meta",
    productCost: "Product cost",
    commission: "Fees",
    fixedCosts: "Fixed costs",
    profit: "Profit",
    loss: "Loss",
    margin: "Margin",
    ticket: "Average order value",
  },
  uncostedOne: "1 purchase has no cost entered.",
  uncostedMany: "purchases have no cost entered.",
  uncostedLink: "Enter the cost in Products.",
  settings: {
    title: "Manual costs",
    intro:
      "Meta reports revenue. Enter here what Meta doesn't know: the fee you pay and your fixed monthly costs, which are spread per day over 30 days.",
    loadError: "We couldn't load your costs. Try again.",
    commission: "Fee on revenue (%)",
    commissionHint:
      "Payment gateway or marketplace, for example. With two decimals: 3.50.",
    commissionInvalid: "Enter a percentage between 0 and 100.",
    fixedTitle: "Fixed costs per month",
    fixedEmpty:
      "You haven't added any fixed costs yet. Add rent, tools or salaries to see your real profit.",
    fixedLabel: "Item",
    fixedLabelInvalid: "Give the cost a name.",
    fixedAmount: "Amount per month",
    fixedAmountInvalid: "Enter an amount.",
    fixedCurrency: "Currency",
    add: "Add fixed cost",
    remove: "Remove",
    save: "Save costs",
    saved: "Costs saved.",
    saveError: "We couldn't save the costs. Check the data and try again.",
    readOnly: "Only admins can edit these costs.",
    perMonth: "per month",
    commissionNone: "No fee entered.",
  },
};
