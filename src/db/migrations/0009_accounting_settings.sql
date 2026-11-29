CREATE TABLE `accounting_settings` (
	`workspace_id` text PRIMARY KEY NOT NULL,
	`commission_bps` integer DEFAULT 0 NOT NULL,
	`fixed_costs` text DEFAULT '[]' NOT NULL,
	`updated_by` text,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`workspace_id`) REFERENCES `workspaces`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "accounting_settings_bps_check" CHECK("accounting_settings"."commission_bps" BETWEEN 0 AND 10000),
	CONSTRAINT "accounting_settings_fixed_costs_check" CHECK(json_valid("accounting_settings"."fixed_costs"))
);
