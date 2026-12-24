import { defineConfig, devices } from "@playwright/test";

const BAS_URL = "http://localhost:4321";

/**
 * E2E för hemsidans prototyp i web/ (docs/08-frontend.md, Prototypen). Körs med `npm run test:web`.
 *
 * Hemsidan är statisk och har exempeldata, så ingen backend, databas eller inloggning behövs. Därför är
 * konfigurationen skild från admin-appens (playwright.config.ts), och testerna kan köras parallellt.
 */
export default defineConfig({
  testDir: "./tests-web",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: BAS_URL,
    // Inte svensk tid, som i Vitest: testerna visar att bönetiderna räknas i Europe/Stockholm var besökaren än är.
    timezoneId: "America/New_York",
    trace: "on-first-retry",
    video: "retain-on-failure",
  },
  projects: [
    { name: "skrivbord", use: { ...devices["Desktop Chrome"] } },
    { name: "mobil", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npm run build && npm run preview",
    cwd: "../web",
    url: `${BAS_URL}/sv/`,
    // Testerna ska gälla den byggda sidan, aldrig en dev-server som redan körs på porten.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
