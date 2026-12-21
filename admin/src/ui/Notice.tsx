import type { ReactNode } from "react";

import { IconGlyph } from "./icons";

/**
 * Information som användaren bör se, men som inte är ett fel, till exempel en påminnelse. Till skillnad från `Alert`
 * har den ingen `role="alert"`: den finns där när sidan laddas och ska inte avbryta en skärmläsare. `action` är en
 * knapp eller länk som visas på slutsidan.
 */
export function Notice({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-[14px] border border-reminder-line bg-reminder px-5 py-4 text-reminder-ink">
      <IconGlyph name="warning" size={22} />
      <div className="min-w-0 flex-1 text-sm">{children}</div>
      {action}
    </div>
  );
}
