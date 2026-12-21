import type { ReactNode } from "react";

/**
 * Information som användaren bör se, men som inte är ett fel, till exempel en påminnelse. Till skillnad från `Alert`
 * har den ingen `role="alert"`: den finns där när sidan laddas och ska inte avbryta en skärmläsare.
 */
export function Notice({ children }: { children: ReactNode }) {
  return <div className="rounded-sm border border-accent bg-surface px-3 py-2 text-sm text-ink">{children}</div>;
}
