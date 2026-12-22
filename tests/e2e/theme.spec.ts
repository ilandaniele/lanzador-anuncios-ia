import { expect, test } from "@playwright/test";

const themes = [
  { stored: "dark", system: "light", expected: "dark" },
  { stored: "light", system: "dark", expected: "light" },
  { stored: null, system: "dark", expected: "light" },
] as const;

for (const { stored, system, expected } of themes) {
  test(`login uses ${expected} with stored ${stored} on a ${system} system`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: system });
    await page.addInitScript((theme) => {
      if (theme) localStorage.setItem("theme", theme);
    }, stored);

    await page.goto("/login");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await expect(page.locator("html")).toHaveAttribute("data-theme", expected);
  });
}
