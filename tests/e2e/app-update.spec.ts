import { expect, type Page } from "@playwright/test";
import { OWNER_EMAIL, signedInAs, WORKSPACE_ID } from "./helpers/session";

const owner = signedInAs(OWNER_EMAIL);
const HISTORY_CHUNK = /\/static\/HistorialPage-.*\.js/;
const ENTRY_FILE = /\/static\/index-.*\.js/;

const serveHtmlInsteadOf = (page: Page, file: RegExp, times?: number) =>
  page.route(
    file,
    (route) =>
      route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
    { times },
  );

async function openHistory(page: Page) {
  await page.goto(`/w/${WORKSPACE_ID}/hoy`);
  await page.getByRole("link", { name: "Historial" }).first().click();
}

owner.describe("after a new version is deployed", () => {
  owner("a page whose file is gone reloads and opens", async ({ page }) => {
    await serveHtmlInsteadOf(page, HISTORY_CHUNK, 1);

    await openHistory(page);

    await expect(
      page.getByRole("heading", { name: "Historial", level: 1 }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/historial$/);
  });

  owner("a page that never loads shows the error once", async ({ page }) => {
    let documentLoads = 0;
    page.on("load", () => documentLoads++);
    await serveHtmlInsteadOf(page, HISTORY_CHUNK);

    await openHistory(page);

    await expect(page.getByRole("alert")).toContainText("Algo salió mal");
    await expect(
      page.getByRole("button", { name: "Recargar la página" }),
    ).toBeVisible();
    expect(documentLoads).toBe(2);
  });

  owner("the app opens when its main file is gone", async ({ page }) => {
    await serveHtmlInsteadOf(page, ENTRY_FILE, 1);

    await page.goto(`/w/${WORKSPACE_ID}/hoy`);

    await expect(
      page.getByRole("heading", { name: "Hoy", level: 1 }),
    ).toBeVisible();
  });

  owner("a main file that never loads reloads only once", async ({ page }) => {
    let documentLoads = 0;
    page.on("load", () => documentLoads++);
    await serveHtmlInsteadOf(page, ENTRY_FILE);

    await page.goto(`/w/${WORKSPACE_ID}/hoy`);

    await expect.poll(() => documentLoads).toBe(2);
    await page.waitForTimeout(3_000);
    expect(documentLoads).toBe(2);
  });
});
