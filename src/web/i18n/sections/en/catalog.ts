import type { catalogText } from "../catalog";
import type { Translated } from "../../shape";

export const catalogTextEn: Translated<typeof catalogText> = {
  glossary: {
    title: "Glossary",
    intro:
      "What each number means and how it's calculated. Ad data comes from Meta; you enter the costs.",
    terms: {
      roas: {
        name: "ROAS",
        definition:
          "Purchase value divided by spend. A ROAS of 2.00 means that for every $1 spent, Meta attributed $2 in purchases.",
      },
      cpa: {
        name: "CPA",
        definition:
          "Cost per purchase: spend divided by the number of purchases.",
      },
      ctr: {
        name: "CTR",
        definition:
          "Clicks divided by impressions, as a percentage. It tells you how many of the people who saw the ad clicked.",
      },
      cpm: {
        name: "CPM",
        definition:
          "Cost per thousand impressions: spend divided by impressions, times a thousand.",
      },
      spend: {
        name: "Spend",
        definition:
          "What Meta charged to show your ads in the period, in the account's currency.",
      },
      purchases: {
        name: "Purchases",
        definition: "Number of purchases Meta attributes to your ads.",
      },
      purchaseValue: {
        name: "Purchase value",
        definition:
          "Sum of the amounts of those purchases, as reported by the pixel to Meta.",
      },
      averageTicket: {
        name: "Average order value",
        definition: "Purchase value divided by the number of purchases.",
      },
      margin: {
        name: "Margin",
        definition:
          "Profit divided by revenue, as a percentage. We calculate it in Accounting.",
      },
      commission: {
        name: "Fees",
        definition:
          "Percentage of revenue that you enter by hand, for example the payment gateway's. It's deducted from profit.",
      },
      fixedCosts: {
        name: "Fixed costs",
        definition:
          "Monthly amounts that you enter by hand. They're prorated over 30 days according to the days in the chosen period.",
      },
      noProduct: {
        name: "No product",
        definition:
          "Spend from campaigns you didn't launch from here, so we don't know which product they belong to. They have no product cost entered.",
      },
    },
    thresholds: {
      title: "Thresholds",
      intro:
        "Every recommendation and every status carries one of these four levels, from best to most urgent.",
      ok: "A campaign or ad performs above your rules. Autopilot proposes scaling the budget or duplicating.",
      watch:
        "There's something to keep an eye on, but no need to act yet. For example, Meta access is about to expire.",
      warn: "ROAS fell below what you defined in the rules. Autopilot proposes pausing.",
      severe:
        "It spends and doesn't sell, or an error is blocking the campaign. You should pause or resolve it now.",
      rulesHint:
        "The exact numbers for each level are those of the Autopilot rules, and only admins can change them.",
      rulesLink: "View the Autopilot rules",
    },
  },
  products: {
    use: "Use",
    edit: "Edit",
    price: "Price",
    cost: "Cost",
    margin: "Margin per unit",
    breakEven: "Break-even ROAS",
    noValue: "—",
    launchError: "We couldn't create the launch. Try again.",
  },
  history: {
    filtersLabel: "Launch filters",
    outcomeLabel: "Result",
    outcome: {
      all: "All",
      ok: "Successful",
      failed: "Failed",
    },
    searchLabel: "Search by campaign or product",
    searchPlaceholder: "E.g. Summer",
    emptyOk: "No successful launches yet.",
    emptyFailed: "No failed launches. Good sign.",
    emptySearch:
      "We couldn't find launches for that search. Try another part of the name.",
  },
};
