import { defineConfig } from "astro/config";

// Hemsidan är helt statisk (docs/08-frontend.md): varje sida byggs till en HTML-fil per språk, /sv/... och /ar/...
// Språken sköts av sidorna under src/pages/[lang]/, inte av Astros i18n-routing, och / skickar vidare till /sv/.
export default defineConfig({
  output: "static",
  // Alla adresser slutar med /, så att /sv/bonetider/ fungerar likadant i dev, preview och på en vanlig webbserver.
  trailingSlash: "always",
  server: { port: 4321 },
  // Inga tredjepartsskript: Astros verktygsrad i dev behövs inte.
  devToolbar: { enabled: false },
});
