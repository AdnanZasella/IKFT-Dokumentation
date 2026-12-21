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
}

/**
 * Sektionerna i vänsternavigeringen, i den ordning de visas. Bara det som är byggt står här (docs/08-frontend.md,
 * Layout). Sektioner för senare faser (Sammankomster, Möten med flera) läggs till när de är byggda.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/", labelKey: "nav.overview", icon: "home", roles: ["ADMIN", "DOCUMENTER"] },
  { to: "/members", labelKey: "nav.members", icon: "users", roles: ["ADMIN", "DOCUMENTER"] },
  { to: "/documenters", labelKey: "nav.documenters", icon: "pen", roles: ["ADMIN"] },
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
