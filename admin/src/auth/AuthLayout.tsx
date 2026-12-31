import type { ReactNode } from "react";

import { directionOf, translate, useLanguage, useT } from "../i18n/language";
import { Brand } from "../ui/Brand";
import { LanguageSwitch } from "../ui/LanguageSwitch";

/**
 * Ramen runt sidorna som visas före själva appen: inloggning och tvingat lösenordsbyte. En mörkgrön yta med föreningens
 * märke och det stilla stjärnmönstret (design/README.md), och formuläret i ett vitt kort. På mobil ligger den gröna
 * ytan överst.
 */
export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  const t = useT();
  const { language } = useLanguage();
  // Versen står på båda språken. Texten säger med flit inget om vad systemet innehåller: sidan nås av alla.
  const other = language === "sv" ? "ar" : "sv";

  return (
    <div className="flex min-h-dvh flex-col bg-paper md:flex-row">
      <section
        aria-label={t("auth.about")}
        className="on-dark relative flex flex-col justify-between gap-8 overflow-hidden bg-accent px-6 py-8 text-on-accent md:w-1/2 md:p-14"
      >
        <StarPattern />
        <div className="relative">
          <Brand />
        </div>
        <div className="relative flex max-w-md flex-col gap-3">
          <p className="text-2xl leading-snug font-bold text-white md:text-4xl md:leading-snug">{t("auth.verse")}</p>
          <p lang={other} dir={directionOf(other)} className="text-xl leading-relaxed text-gold-light md:text-2xl">
            {translate(other, "auth.verse")}
          </p>
          <p className="text-sm text-on-accent-muted">{t("auth.verseSource")}</p>
        </div>
      </section>
      <main className="flex flex-1 items-center justify-center px-4 py-10 md:px-6">
        <div className="flex w-full max-w-100 flex-col gap-6">
          <div className="flex justify-end">
            <LanguageSwitch />
          </div>
          <h1 className="text-3xl font-bold text-accent">{title}</h1>
          <div className="rounded-[18px] border border-card-line bg-surface p-6 md:p-7">{children}</div>
        </div>
      </main>
    </div>
  );
}

/** Ett åttauddigt stjärnmönster i guld med låg täckning. Bara prydnad. */
function StarPattern() {
  return (
    <svg aria-hidden="true" width="100%" height="100%" className="pointer-events-none absolute inset-0">
      <defs>
        <pattern id="stjarnmonster" width="96" height="96" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#c9a24a" strokeOpacity="0.28" strokeWidth="1.2">
            <path d="M24 24h48v48H24z" />
            <path d="M48 14l34 34-34 34-34-34z" />
            <circle cx="48" cy="48" r="6" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#stjarnmonster)" />
    </svg>
  );
}
