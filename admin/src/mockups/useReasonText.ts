import { useCallback } from "react";

import { useT } from "../i18n/language";
import { GRANT_RULES } from "./data";
import type { GrantReason } from "./grantStatus";

/** Texten för ett skäl till att en sammankomst inte räknas, med de gränser som gäller. */
export function useReasonText(): (reason: GrantReason) => string {
  const t = useT();
  return useCallback(
    (reason) =>
      t(`grant.${reason}`, {
        minutes: String(GRANT_RULES.minMinutes),
        count: String(GRANT_RULES.minParticipants),
        from: String(GRANT_RULES.minAge),
        to: String(GRANT_RULES.maxAge),
      }),
    [t],
  );
}
