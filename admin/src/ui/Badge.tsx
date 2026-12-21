import type { ReactNode } from "react";

/** Färgerna för statusbrickor ur designförslaget. Alla textpar ger minst 4,5:1. */
const TONES = {
  green: "bg-[#e3efe7] text-[#1d5b3f]",
  yellow: "bg-[#fbf1d9] text-[#6b4e0f]",
  grey: "bg-[#eeebe2] text-[#44504a]",
} as const;

/** En liten rundad bricka för en status, till exempel Aktiv eller Inaktiv. */
export function Badge({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${TONES[tone]}`}>
      {children}
    </span>
  );
}
