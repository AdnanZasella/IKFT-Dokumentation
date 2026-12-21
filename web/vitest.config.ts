import { defineConfig } from "vitest/config";

// Vitest testar ren logik i src/ (nästa bön, exempeldatan, översättningar). Sidorna själva prövas i e2e/.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    // En tidszon som inte är svensk, både lokalt och i CI. Då bevisar testerna att bönetiderna räknas i
    // Europe/Stockholm oavsett var besökarens dator står, och att datum inte flyttas en dag (samma som i admin).
    env: { TZ: "America/New_York" },
  },
});
