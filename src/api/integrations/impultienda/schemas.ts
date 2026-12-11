import { z } from "zod";

const providerId = z.union([z.string().min(1), z.number()]).transform(String);

const orderItemSchema = z.looseObject({
  product_id: providerId,
  type: z.string().nullish(),
});

const orderDataSchema = z.looseObject({
  order_id: providerId,
  subscription_id: providerId.nullish(),
  items: z.array(orderItemSchema).optional(),
  total: z.number().optional(),
  currency: z.string().optional(),
  tracking: z.looseObject({ utm_content: z.string().nullish() }).nullish(),
});

export const impultiendaWebhookSchema = z.looseObject({
  id: z.string().min(1).max(128),
  event: z.string().min(1),
  test: z.boolean().nullish(),
  data: orderDataSchema,
});

export const approvedOrderSchema = orderDataSchema.required({
  items: true,
  total: true,
  currency: true,
});

export type ImpultiendaOrder = z.infer<typeof orderDataSchema>;
export type ApprovedOrder = z.infer<typeof approvedOrderSchema>;

export const SUBSCRIPTION_EVENTS = [
  "subscription.activated",
  "subscription.renewed",
  "subscription.payment_failed",
  "subscription.canceled",
] as const;

const subscriptionDataSchema = z.looseObject({
  subscription_id: providerId,
  order_id: providerId.nullish(),
  product_id: providerId,
  current_period_end: z.iso.datetime({ offset: true }).nullish(),
});

export const impultiendaSubscriptionWebhookSchema = z.looseObject({
  event: z.string().min(1),
  test: z.boolean().nullish(),
  data: subscriptionDataSchema,
});

export type ImpultiendaSubscription = z.infer<typeof subscriptionDataSchema>;
