import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { ADMIN, DOKUMENTERARE } from "../support/konton";

// Rollmatrisen och vad endpointen svarar testas i backenden. Här prövas bara att Översikt och rollspärren fungerar i
// en riktig webbläsare, mot den riktiga backenden. Ett test som öppnar mobilmenyn läggs till när det finns fler sidor
// att navigera till (#50).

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

// Att en utloggad skickas till inloggningen prövas redan i forsta-inloggningen.spec.ts och i RequireRole.test.tsx.
