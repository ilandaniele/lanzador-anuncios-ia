import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { existsSync } from "node:fs";
import { defineConfig } from "vitest/config";

const migrationsDir = "src/db/migrations";
const migrations = existsSync(migrationsDir)
  ? await readD1Migrations(migrationsDir)
  : [];

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.jsonc" },
      remoteBindings: false,
      miniflare: {
        bindings: {
          TEST_MIGRATIONS: migrations,
          TOKEN_ENC_KEY_V1: "dGVzdC10b2tlbi1lbmNyeXB0aW9uLWtleS0zMmJ5dGU=",
          META_APP_SECRET: "test-app-secret",
          MP_ACCESS_TOKEN: "test-mp-access-token",
          MP_WEBHOOK_SECRET: "test-mp-webhook-secret",
          IMPULTIENDA_WEBHOOK_SECRET: "test-impultienda-webhook-secret",
          IMPULTIENDA_SUBSCRIPTION_SECRET:
            "test-impultienda-subscription-secret",
          APP_ORIGIN: "http://localhost:5173",
          EMAIL_LINK_ORIGIN: "https://links.example.test",
        },
      },
    }),
  ],
  test: {
    name: "workers",
    include: ["tests/integration/**/*.test.ts", "tests/unit/**/*.test.ts"],
    exclude: ["tests/unit/eslint-boundaries.test.ts"],
    setupFiles: ["tests/setup/apply-migrations.ts", "tests/setup/msw.ts"],
  },
});
