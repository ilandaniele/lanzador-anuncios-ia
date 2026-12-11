import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { env } from "cloudflare:workers";
import { bytesToHex, hmacSha256 } from "../../src/api/lib/hash";
import { plans } from "../../src/db/schema/auth";

export const IMPULTIENDA_TEST_SECRET = "test-impultienda-webhook-secret";
export const IMPULTIENDA_CHECKOUT_URL =
  "https://tienda.impultienda.ar/checkout/lanzador-starter?ref=abc";
export const STARTER_PRODUCT_ID = "prod-starter";
export const STARTER_PRICE_MINOR = 2000;

export interface SignedBody {
  body: string;
  timestamp?: string;
  secret?: string;
}

export async function signImpultiendaWebhook({
  body,
  timestamp = String(Math.floor(Date.now() / 1000)),
  secret = IMPULTIENDA_TEST_SECRET,
}: SignedBody) {
  const signature = bytesToHex(
    await hmacSha256(secret, `${timestamp}.${body}`),
  );
  return {
    "x-impultienda-timestamp": timestamp,
    "x-impultienda-signature": signature,
  };
}

export const mapStarterToImpultienda = () =>
  drizzle(env.DB)
    .update(plans)
    .set({
      impultiendaProductId: STARTER_PRODUCT_ID,
      impultiendaCheckoutUrl: IMPULTIENDA_CHECKOUT_URL,
      currency: "USD",
      priceMonthlyMinor: STARTER_PRICE_MINOR,
    })
    .where(eq(plans.id, "starter"));

export const IMPULTIENDA_SUBSCRIPTION_TEST_SECRET =
  "test-impultienda-subscription-secret";

export async function signImpultiendaSubscription(
  body: string,
  secret = IMPULTIENDA_SUBSCRIPTION_TEST_SECRET,
) {
  return {
    "x-impultienda-signature": bytesToHex(await hmacSha256(secret, body)),
  };
}
