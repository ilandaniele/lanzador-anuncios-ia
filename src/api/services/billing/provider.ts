import type { BillingProvider } from "../../../shared/billing";
import type { Env } from "../../env";

type MercadoPagoSecrets = Pick<Env, "MP_ACCESS_TOKEN" | "MP_WEBHOOK_SECRET">;
type ImpultiendaSecrets = Pick<
  Env,
  "IMPULTIENDA_WEBHOOK_SECRET" | "IMPULTIENDA_SUBSCRIPTION_SECRET"
>;

export const billingProvider = (
  env: Pick<Env, "BILLING_PROVIDER">,
): BillingProvider =>
  env.BILLING_PROVIDER === "impultienda" ? "impultienda" : "mercadopago";

export const isMercadoPagoConfigured = <
  Configurable extends MercadoPagoSecrets,
>(
  env: Configurable,
): env is Configurable & Record<keyof MercadoPagoSecrets, string> =>
  Boolean(env.MP_ACCESS_TOKEN && env.MP_WEBHOOK_SECRET);

export const isImpultiendaConfigured = <
  Configurable extends ImpultiendaSecrets,
>(
  env: Configurable,
): env is Configurable & Record<keyof ImpultiendaSecrets, string> =>
  Boolean(
    env.IMPULTIENDA_WEBHOOK_SECRET && env.IMPULTIENDA_SUBSCRIPTION_SECRET,
  );

export const isBillingConfigured = (
  env: Pick<
    Env,
    keyof MercadoPagoSecrets | keyof ImpultiendaSecrets | "BILLING_PROVIDER"
  >,
): boolean =>
  billingProvider(env) === "impultienda"
    ? isImpultiendaConfigured(env)
    : isMercadoPagoConfigured(env);
