import type { metricsChartsText } from "../metrics-charts";
import type { Translated } from "../../shape";

export const metricsChartsTextEn: Translated<typeof metricsChartsText> = {
  dailyTitle: "Spend per day",
  dailyLoading: "Loading spend per day",
  dailyEmpty:
    "No daily spend in this range yet. When Meta reports it, you'll see it here.",
  dailyBarLabel: "Spend on",
  productTitle: "Spend per product",
  productLoading: "Loading spend per product",
  productEmpty:
    "No spend to split by product. Launch a campaign from a product and you'll see it here.",
  productHint:
    "Only campaigns launched from Lanzador have a product. The rest count as No product.",
  productBarLabel: "Spend on",
  noProduct: "No product",
  product: "Product",
  tabGallery: "Gallery",
  galleryLabel: "Ad gallery",
  cpa: "CPA",
  purchases: "Purchases",
  previewOpen: "View preview of",
  previewFrameTitle: "Ad preview in Meta",
  previewLoading: "Loading preview",
  previewError: "We couldn't load the preview. Try again.",
  previewUnsafe: "Meta returned a preview that we can't show.",
  copyText: "Copy text",
  copyDone: "Text copied",
  copyFailed: "We couldn't copy the text.",
};
