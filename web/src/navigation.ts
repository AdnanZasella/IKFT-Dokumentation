import type { MessageKey } from "./i18n";

/** Hemsidans sektioner i huvudmenyn. Menyn visar bara sidor som finns (docs/08-frontend.md, grenen prototyp/design). */
export type Section = "prayerTimes" | "activities" | "articles" | "about" | "membership" | "support";

export interface NavLink {
  section: Section;
  /** Adressen utan språk, se `localizedPath`. */
  path: string;
  label: MessageKey;
}

/** Länkarna i menyn. "Stöd moskén" är en guldknapp bredvid språkväljaren och ligger därför i SiteHeader.astro. */
export const NAV_LINKS: readonly NavLink[] = [
  { section: "prayerTimes", path: "/bonetider/", label: "nav.prayerTimes" },
  { section: "activities", path: "/verksamhet/", label: "nav.activities" },
  { section: "articles", path: "/artiklar/", label: "nav.articles" },
  { section: "about", path: "/om-oss/", label: "nav.about" },
  { section: "membership", path: "/bli-medlem/", label: "nav.membership" },
];
