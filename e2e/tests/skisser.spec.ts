import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { ADMIN, DOKUMENTERARE } from "../support/konton";

// Skisserna av senare faser (admin/src/mockups/, docs/08). De har exempeldata och sparar inget, så beteendet testas i
// Vitest. Här prövas bara det som kräver en riktig webbläsare: kontrast, sidledsskroll och att menyn leder rätt.
const SKISSER = [
  { adress: "/sessions", rubrik: "Sammankomster" },
  { adress: "/sessions/attendance", rubrik: "Registrera närvaro" },
  { adress: "/meetings", rubrik: "Möten" },
  { adress: "/meetings/styrelsemote-2026-12-09", rubrik: "Styrelsemöte" },
  { adress: "/groups", rubrik: "Verksamheter" },
  { adress: "/website", rubrik: "Bönetider på hemsidan" },
  { adress: "/website/articles", rubrik: "Artiklar" },
  { adress: "/reports", rubrik: "Rapporter" },
] as const;

async function kontrolleraSidan(page: Page) {
  const resultat = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(resultat.violations).toEqual([]);

  // En smal telefon. Breda tabeller ska skrolla i sin egen ruta, inte flytta hela sidan.
  await page.setViewportSize({ width: 360, height: 800 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
    .toBe(0);
}

test.describe("som admin", () => {
  test.use({ storageState: ADMIN.sparadInloggning });

  for (const { adress, rubrik } of SKISSER) {
    test(`${adress} är märkt som skiss och tillgänglig`, async ({ page }) => {
      await page.goto(adress);
      await expect(page.getByRole("heading", { level: 1, name: rubrik })).toBeVisible();
      await expect(page.getByText(/^Skiss, Fas \d: sidan är inte byggd än\.$/)).toBeVisible();
      if (adress === "/website") {
        // Den breda tabellen och de röda felraderna finns först när en fil visas.
        await page.getByRole("button", { name: "Visa exempelfil med fel" }).click();
        await expect(page.getByRole("table")).toBeVisible();
      }

      await kontrolleraSidan(page);
    });
  }

  test("en skiss på arabiska vänds och är tillgänglig", async ({ page }) => {
    await page.goto("/reports");
    await page.getByRole("button", { name: "العربية" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "التقارير" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await kontrolleraSidan(page);
  });
});

test.describe("som dokumenterare", () => {
  test.use({ storageState: DOKUMENTERARE.sparadInloggning });

  test("registrerar närvaro från menyn och ser när villkoren för bidrag är uppfyllda", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) {
      await page.getByRole("button", { name: "Meny" }).click();
    }
    await page.getByRole("link", { name: "Sammankomster Skiss" }).click();
    await page.getByRole("link", { name: "Registrera närvaro för Ungdomsträff" }).click();

    const sammanfattning = page.getByRole("region", { name: "Sammanfattning" });
    await expect(sammanfattning.getByText("Räknas inte för bidrag")).toBeVisible();
    for (const namn of ["Yusuf Exempelzade", "Omar Testberg", "Amira Provsson"]) {
      await page.getByRole("checkbox", { name: namn }).check();
    }
    await expect(sammanfattning.getByText("Uppfyller villkoren för bidrag")).toBeVisible();

    await page.getByRole("button", { name: "Spara närvaro" }).click();
    await expect(page.getByRole("status")).toHaveText("Det här är en skiss. Inget sparades.");
  });
});
