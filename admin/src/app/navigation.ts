import type { AccountInfo } from "../api/types";
import { type Language, translate } from "../i18n/language";
import type { MessageKey } from "../i18n/sv";
import type { IconName } from "../ui/icons";

/** Kontots roll, som backenden anger den. */
export type Role = AccountInfo["role"];

export interface NavItem {
  to: string;
  /** Namnet i menyn, som nyckel i översättningsfilerna (`i18n/sv.ts`). */
  labelKey: MessageKey;
  icon: IconName;
  /** De roller som får använda sektionen. Backenden kontrollerar behörigheten oavsett. */
  roles: readonly Role[];
  /** Finns bara på skisser av senare faser (`src/mockups/`): fasen då sidan byggs. Menyn märker dem med "Skiss". */
  phase?: Phase;
}

/** Faserna efter den första (docs/00). */
export type Phase = 2 | 3 | 4 | 5;

/**
 * Sektionerna i vänsternavigeringen, i den ordning de visas (docs/08-frontend.md, Layout). På grenen prototyp/design
 * finns även skisser av senare faser. På main visas bara det som är byggt.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/", labelKey: "nav.overview", icon: "home", roles: ["ADMIN", "DOCUMENTER"] },
  { to: "/sessions", labelKey: "nav.sessions", icon: "calendar", roles: ["ADMIN", "DOCUMENTER"], phase: 2 },
  { to: "/meetings", labelKey: "nav.meetings", icon: "document", roles: ["ADMIN", "DOCUMENTER"], phase: 3 },
  { to: "/members", labelKey: "nav.members", icon: "users", roles: ["ADMIN", "DOCUMENTER"] },
  { to: "/documenters", labelKey: "nav.documenters", icon: "pen", roles: ["ADMIN"] },
  { to: "/groups", labelKey: "nav.groups", icon: "grid", roles: ["ADMIN"], phase: 2 },
  { to: "/website", labelKey: "nav.website", icon: "globe", roles: ["ADMIN"], phase: 4 },
  { to: "/reports", labelKey: "nav.reports", icon: "chart", roles: ["ADMIN"], phase: 5 },
  { to: "/account", labelKey: "nav.account", icon: "user", roles: ["ADMIN", "DOCUMENTER"] },
];

/** Sektionerna som rollen får använda. */
export function navItemsFor(role: Role, items: readonly NavItem[] = NAV_ITEMS): NavItem[] {
  return items.filter((item) => item.roles.includes(role));
}

const ROLE_KEYS: Record<Role, MessageKey> = { ADMIN: "role.ADMIN", DOCUMENTER: "role.DOCUMENTER" };

/** Rollens namn som det visas för användaren, på språket. */
export function roleLabel(role: Role, language: Language = "sv"): string {
  return translate(language, ROLE_KEYS[role]);
}
