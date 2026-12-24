import type { ReactNode } from "react";

import type { Phase } from "../app/navigation";
import { useT } from "../i18n/language";
import type { MessageKey } from "../i18n/sv";
import { Notice } from "../ui/Notice";

interface MockupPageProps {
  titleKey: MessageKey;
  introKey: MessageKey;
  /** Fasen då den riktiga sidan byggs (docs/00). */
  phase: Phase;
  /** En knapp eller länk bredvid rubriken. */
  action?: ReactNode;
  children: ReactNode;
}

/**
 * Ramen för varje skiss av en senare fas: rubriken, och en remsa som säger att sidan är en skiss med exempeldata. Alla
 * skisser använder den, så att ingen kan se ut som en färdig sida.
 */
export function MockupPage({ titleKey, introKey, phase, action, children }: MockupPageProps) {
  const t = useT();
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <Notice>
        <strong className="block font-semibold">{t("mockup.title", { phase: String(phase) })}</strong>
        {t("mockup.text")}
      </Notice>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-accent">{t(titleKey)}</h1>
          <p className="max-w-3xl text-sm text-muted">{t(introKey)}</p>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
