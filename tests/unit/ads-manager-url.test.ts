import { describe, expect, it } from "vitest";
import { adsManagerUrl } from "../../src/shared/ads-manager-url";

const BASE = "https://adsmanager.facebook.com/adsmanager/manage";

describe("adsManagerUrl", () => {
  it("builds the campaign url", () => {
    expect(adsManagerUrl("123", "campaign", "c9")).toBe(
      `${BASE}/campaigns?act=123&selected_campaign_ids=c9`,
    );
  });

  it("builds the adset url", () => {
    expect(adsManagerUrl("123", "adset", "s9")).toBe(
      `${BASE}/adsets?act=123&selected_adset_ids=s9`,
    );
  });

  it("builds the ad url", () => {
    expect(adsManagerUrl("123", "ad", "a9")).toBe(
      `${BASE}/ads?act=123&selected_ad_ids=a9`,
    );
  });

  it("strips the act_ prefix from the ad account id", () => {
    expect(adsManagerUrl("act_123", "campaign", "c9")).toBe(
      adsManagerUrl("123", "campaign", "c9"),
    );
  });

  it("returns null when an id is missing", () => {
    expect(adsManagerUrl(null, "campaign", "c9")).toBeNull();
    expect(adsManagerUrl("123", "ad", null)).toBeNull();
    expect(adsManagerUrl("", "adset", "s9")).toBeNull();
  });
});
