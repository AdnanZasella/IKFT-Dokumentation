import { useT } from "../i18n/language";
import { IconGlyph } from "./icons";

/** Föreningens märke på mörkgrönt: guldruta med en moské i linjer, "IKFT" och föreningens namn. */
export function Brand() {
  const t = useT();
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold text-accent">
        <IconGlyph name="mosque" size={24} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-lg leading-tight font-bold text-white">IKFT</span>
        <span className="text-xs leading-snug text-on-accent-muted">{t("common.association")}</span>
      </span>
    </div>
  );
}
