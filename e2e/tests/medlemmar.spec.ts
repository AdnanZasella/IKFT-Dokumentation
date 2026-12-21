import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { ADMIN } from "../support/konton";

test.describe("med sparad inloggning som admin", () => {
  test.use({ storageState: ADMIN.sparadInloggning });

  test("lägger till en medlem, hittar den i listan och inaktiverar den", async ({ page }) => {
    // Eget efternamn per körning, så att testet går att köra om mot samma backend. Påhittad person.
    const efternamn = `Provsson-${crypto.randomUUID().slice(0, 8)}`;

    await page.goto("/members");
    await page.getByRole("link", { name: "Lägg till medlem" }).click();
    await page.getByLabel("Förnamn").fill("Testa");
    await page.getByLabel("Efternamn").fill(efternamn);
    await page.getByLabel("Födelsedatum").fill("2012-03-04");
    await page.getByLabel("Hemkommun").fill("Trollhättan");
    await page.getByRole("button", { name: "Spara" }).click();

    await expect(page.getByRole("heading", { level: 1, name: `Testa ${efternamn}` })).toBeVisible();
    await expect(page.getByRole("region", { name: "Ändringslogg" }).getByText("Skapad")).toBeVisible();

    await page.getByRole("link", { name: "Till medlemmarna" }).click();
    await page.getByLabel("Sök").fill(efternamn);
    await expect(page.getByRole("link", { name: `Testa ${efternamn}` })).toBeVisible();

    const resultat = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(resultat.violations).toEqual([]);

    await page.getByRole("link", { name: `Testa ${efternamn}` }).click();
    await page.getByRole("button", { name: "Inaktivera" }).click();
    await page.getByRole("button", { name: "Ja, inaktivera" }).click();

    await expect(page.getByRole("button", { name: "Aktivera" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Ändringslogg" }).getByText("Inaktiverad")).toBeVisible();
  });
});
