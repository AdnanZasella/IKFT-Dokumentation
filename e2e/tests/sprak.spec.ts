import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { ADMIN } from "../support/konton";

test.describe("med sparad inloggning som admin", () => {
  test.use({ storageState: ADMIN.sparadInloggning });

  // Varje test får en ny webbläsarprofil, så att det sparade språket inte följer med till andra tester.
  test("byter till arabiska, vänder sidan och har inga tillgänglighetsfel", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Översikt" })).toBeVisible();

    await page.getByRole("button", { name: "العربية" }).click();

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.getByRole("heading", { level: 1, name: "نظرة عامة" })).toBeVisible();
    await expect(page.getByRole("region", { name: "الموثّق الحالي" })).toBeVisible();

    const resultat = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(resultat.violations).toEqual([]);

    // Valet finns kvar när sidan laddas om.
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "نظرة عامة" })).toBeVisible();
  });
});
