import type { AccountInfo } from "../api/types";
import type { IconName } from "../ui/icons";

/** Kontots roll, som backenden anger den. */
export type Role = AccountInfo["role"];

export interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  /** De roller som får använda sektionen. Backenden kontrollerar behörigheten oavsett. */
  roles: readonly Role[];
}

/**
 * Sektionerna i vänsternavigeringen, i den ordning de visas. Bara det som är byggt står här (docs/08-frontend.md,
 * Layout): Medlemmar, Dokumenterare, Ändringslogg och Konto läggs till i #50–#52.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/", label: "Översikt", icon: "home", roles: ["ADMIN", "DOCUMENTER"] },
];

/** Sektionerna som rollen får använda. */
export function navItemsFor(role: Role, items: readonly NavItem[] = NAV_ITEMS): NavItem[] {
  return items.filter((item) => item.roles.includes(role));
}

const ROLE_LABELS: Record<Role, string> = { ADMIN: "Admin", DOCUMENTER: "Dokumenterare" };

/** Rollens namn som det visas för användaren. */
export function roleLabel(role: Role): string {
  return ROLE_LABELS[role];
}
