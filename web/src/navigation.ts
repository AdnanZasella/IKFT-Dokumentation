import type { MessageKey } from "./i18n";

/** Hemsidans sektioner i huvudmenyn. Menyn visar bara sidor som finns (docs/08-frontend.md, grenen prototyp/design). */
export type Section = "prayerTimes" | "activities" | "membership" | "support";

export interface NavLink {
  section: Section;
  /** Adressen utan språk, se `localizedPath`. */
  path: string;
  label: MessageKey;
}

/** "Stöd moskén" står sist och visas som en guldknapp, som i designförslaget. */
export const NAV_LINKS: readonly NavLink[] = [
  { section: "prayerTimes", path: "/bonetider/", label: "nav.prayerTimes" },
  { section: "activities", path: "/verksamhet/", label: "nav.activities" },
  { section: "membership", path: "/bli-medlem/", label: "nav.membership" },
  { section: "support", path: "/stod-mosken/", label: "nav.support" },
];
