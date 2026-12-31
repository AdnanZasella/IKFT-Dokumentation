import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

// Måndag 21 december 2026 kl. 13:00 i Sverige. Exempeltiden för asr den dagen är 13:12.
const NU = new Date("2026-12-21T12:00:00Z");

// Huvudsidorna med rubriken (h1) på båda språken.
const SIDOR = [
  { adress: "/", sv: "En plats för bön, kunskap och gemenskap", ar: "مكان للصلاة والعلم والأخوّة" },
  { adress: "/bonetider/2026-12/", sv: "Bönetider", ar: "مواقيت الصلاة" },
  { adress: "/verksamhet/", sv: "Verksamhet", ar: "الأنشطة" },
  { adress: "/artiklar/", sv: "Artiklar", ar: "المقالات" },
  // Artikeln är på svenska även under /ar/, eftersom artiklar inte översätts.
  { adress: "/artiklar/kvinnans-stallning/", sv: "Kvinnans ställning i islam", ar: "Kvinnans ställning i islam" },
  { adress: "/om-oss/", sv: "Om oss", ar: "من نحن" },
  { adress: "/stod-mosken/", sv: "Stöd moskén", ar: "ادعم المسجد" },
  { adress: "/bli-medlem/", sv: "Bli medlem", ar: "انضم كعضو" },
] as const;

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(NU);
});

/** På mobil ligger länkarna bakom menyknappen. */
async function oppnaMenyn(page: Page, isMobile: boolean) {
  if (isMobile) {
    await page.getByRole("banner").getByText("Meny", { exact: true }).click();
  }
}

test("startsidan visar nästa bön, och språkväljaren vänder sidan till arabiska", async ({ page }) => {
  await page.goto("/sv/");
  const idag = page.getByRole("region", { name: "Bönetider i dag" });
  await expect(idag.getByText("Måndag 21 december")).toBeVisible();
  await expect(idag.getByText("Nästa bön: Asr om 12 min")).toBeVisible();

  await page.getByRole("link", { name: "العربية" }).click();

  await expect(page).toHaveURL("/ar/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1, name: "مكان للصلاة والعلم والأخوّة" })).toBeVisible();
  await expect(page.getByText("الصلاة القادمة: العصر")).toBeVisible();
});

test("menyn leder till månadens bönetider, med dagens rad och nästa bön markerade", async ({ page, isMobile }) => {
  await page.goto("/sv/");
  await oppnaMenyn(page, isMobile);
  await page.getByRole("navigation", { name: "Huvudmeny" }).getByRole("link", { name: "Bönetider" }).click();

  await expect(page).toHaveURL("/sv/bonetider/2026-12/");
  const idag = page.getByRole("row", { name: "i dag" });
  await expect(idag).toHaveAttribute("aria-current", "date");
  await expect(idag.getByRole("rowheader", { name: "21" })).toBeVisible();
  const asr = idag.getByRole("cell", { name: /^13:12.*nästa bön$/ });
  await expect(asr).toBeVisible();

  // Utskriften är svart på vitt, även cellen som är guld på skärmen.
  await page.emulateMedia({ media: "print" });
  await expect(asr).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(asr).toHaveCSS("color", "rgb(0, 0, 0)");
});

test("menyn leder till artiklarna, och en arabisk artikel behåller sitt språk på den svenska sidan", async ({
  page,
  isMobile,
}) => {
  await page.goto("/sv/");
  await oppnaMenyn(page, isMobile);
  const meny = page.getByRole("navigation", { name: "Huvudmeny" });
  const sidhuvud = page.getByRole("banner");
  await expect(sidhuvud.getByRole("link", { name: "Logga in" })).toHaveAttribute("href", /\/login$/);
  await meny.getByRole("link", { name: "Artiklar" }).click();
  await page.getByRole("link", { name: "أهمية طلب العلم" }).click();

  await expect(page).toHaveURL("/sv/artiklar/kunskap/");
  await expect(page.locator("html")).toHaveAttribute("lang", "sv");
  const artikel = page.getByRole("article");
  await expect(artikel).toHaveAttribute("lang", "ar");
  await expect(artikel).toHaveAttribute("dir", "rtl");
  await expect(page.getByText("På arabiska")).toBeVisible();
});

test.describe("utan JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("visas allt innehåll, men inga knappar som inte fungerar", async ({ page }) => {
    await page.goto("/sv/bonetider/2026-12/");
    await expect(page.getByRole("row")).toHaveCount(32);
    await expect(page.getByRole("button")).toHaveCount(0);

    await page.goto("/sv/verksamhet/");
    await expect(page.getByText("Fotboll")).toBeVisible();
    await expect(page.getByRole("button")).toHaveCount(0);
  });
});

test("verksamheten filtreras per målgrupp, och det som är för alla är kvar", async ({ page }) => {
  await page.goto("/sv/verksamhet/");
  const kvinnor = page.getByRole("button", { name: "Kvinnor" });
  await expect(page.getByText("Fotboll")).toBeVisible();

  await kvinnor.click();

  await expect(kvinnor).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Alla" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Studiecirkel")).toBeVisible();
  await expect(page.getByText("Fredagsbön med predikan")).toBeVisible();
  await expect(page.getByText("Fotboll")).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("Visar 2 av 9 i veckoschemat");
});

for (const sprak of ["sv", "ar"] as const) {
  for (const sida of SIDOR) {
    const adress = `/${sprak}${sida.adress}`;

    test(`${adress} är tillgänglig, anropar bara hemsidan och skrollar inte i sidled`, async ({ page, baseURL }) => {
      const andraUrsprung: string[] = [];
      page.on("request", (anrop) => {
        const url = new URL(anrop.url());
        if (url.protocol.startsWith("http") && url.origin !== baseURL) {
          andraUrsprung.push(anrop.url());
        }
      });

      await page.goto(adress);
      await expect(page.getByRole("heading", { level: 1, name: sida[sprak] })).toBeVisible();
      // Typsnitten hämtas sist. Vänta in dem, så att ett anrop till en typsnittstjänst hinner synas.
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect(andraUrsprung).toEqual([]);

      const resultat = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(resultat.violations).toEqual([]);

      // En smal telefon. Breda tabeller ska skrolla i sin egen ruta, inte flytta hela sidan.
      await page.setViewportSize({ width: 360, height: 800 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
        .toBe(0);
    });
  }
}
