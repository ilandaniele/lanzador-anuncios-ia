import { expect, type Page } from "@playwright/test";
import { OWNER_EMAIL, signedInAs, WORKSPACE_ID } from "./helpers/session";

const owner = signedInAs(OWNER_EMAIL);
const HISTORY_CHUNK = /\/static\/HistorialPage-.*\.js/;

const serveHtmlInsteadOfChunk = (page: Page, times?: number) =>
  page.route(
    HISTORY_CHUNK,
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
    await serveHtmlInsteadOfChunk(page, 1);

    await openHistory(page);

    await expect(
      page.getByRole("heading", { name: "Historial", level: 1 }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/historial$/);
  });

  owner("a page that never loads shows the error once", async ({ page }) => {
    let documentLoads = 0;
    page.on("load", () => documentLoads++);
    await serveHtmlInsteadOfChunk(page);

    await openHistory(page);

    await expect(page.getByRole("alert")).toContainText("Algo salió mal");
    await expect(
      page.getByRole("button", { name: "Recargar la página" }),
    ).toBeVisible();
    expect(documentLoads).toBe(2);
  });
});
