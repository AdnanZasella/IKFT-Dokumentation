import { useT } from "../i18n/language";
import type { MessageKey } from "../i18n/sv";

/** Platshållare för en sida som byggs i en egen issue. Visas inom `AppShell`, som har sidans `<main>`. */
export function Placeholder({ titleKey }: { titleKey: MessageKey }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-2xl font-bold text-accent">{t(titleKey)}</h1>
      <p className="text-muted">{t("placeholder.text")}</p>
    </div>
  );
}
