/** Klasserna för en knapp, så att en länk som ser ut som en knapp får samma utseende som `Button`. */
export const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border px-4 text-base font-semibold";

export const BUTTON_VARIANTS = {
  primary: "border-accent bg-accent text-white enabled:hover:bg-accent-strong",
  secondary: "border-line bg-surface text-ink enabled:hover:bg-paper",
  gold: "border-gold bg-gold text-accent enabled:hover:bg-gold-light",
} as const;
