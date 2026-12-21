import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { ADMIN, DOKUMENTERARE } from "../support/konton";

// Rollmatrisen och vad endpointen svarar testas i backenden. Här prövas bara att skalet och rollspärren fungerar i en
// riktig webbläsare, mot den riktiga backenden.

test.describe("som admin", () => {
  test.use({ storageState: ADMIN.sparadInloggning });

  test("Översikt visar aktiv dokumenterare och har inga tillgänglighetsfel", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Översikt" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Aktiv dokumenterare" })).toBeVisible();

    const resultat = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(resultat.violations).toEqual([]);
  });
});

test.describe("som dokumenterare", () => {
  test.use({ storageState: DOKUMENTERARE.sparadInloggning });

  test("får en tydlig sida på en adress som bara är för Admin", async ({ page }) => {
    await page.goto("/documenters");

    await expect(page.getByRole("heading", { name: "Ingen behörighet" })).toBeVisible();
    await page.getByRole("link", { name: "Till Översikt" }).click();
    await expect(page.getByRole("heading", { name: "Översikt" })).toBeVisible();
  });
});

test("utloggad skickas till inloggningen från en sida i appen", async ({ page }) => {
  await page.goto("/documenters");

  await expect(page.getByRole("heading", { name: "Inloggning" })).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});
