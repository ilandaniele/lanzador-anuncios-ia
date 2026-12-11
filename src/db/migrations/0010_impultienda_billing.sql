CREATE TABLE `billing_webhook_deliveries` (
	`id` text PRIMARY KEY NOT NULL,
	`provider` text NOT NULL,
	`received_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `plans` ADD `impultienda_product_id` text;--> statement-breakpoint
ALTER TABLE `plans` ADD `impultienda_checkout_url` text;--> statement-breakpoint
ALTER TABLE `subscriptions` ADD `provider` text DEFAULT 'mercadopago' NOT NULL CONSTRAINT "subscriptions_provider_check" CHECK(`provider` IN ('mercadopago','impultienda'));
