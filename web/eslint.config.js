import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import astro from "eslint-plugin-astro";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  // .astro/ är Astros genererade typer.
  { ignores: ["dist", ".astro"] },
  {
    files: ["**/*.ts"],
    extends: [js.configs.recommended, ...tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  // Komponenterna och sidorna (.astro), med skripten i dem.
  ...astro.configs["flat/recommended"],
  {
    files: ["**/*.astro"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["*.config.{js,mjs,ts}", "scripts/**"],
    languageOptions: { globals: globals.node },
  },
);
