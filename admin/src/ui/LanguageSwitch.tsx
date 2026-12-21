import { type Language, LANGUAGES, useLanguage, useT } from "../i18n/language";

/** Språkens namn på sitt eget språk, så att den som inte förstår det valda språket hittar sitt. */
const NAMES: Record<Language, string> = { sv: "Svenska", ar: "العربية" };

/** Växeln Svenska | العربية. Den valda knappen är mörkgrön och har `aria-pressed`. */
export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  const t = useT();

  return (
    <div
      role="group"
      aria-label={t("language.label")}
      className="inline-flex rounded-full border border-card-line bg-surface p-1"
    >
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={option === language}
          onClick={() => setLanguage(option)}
          className={`min-h-9 rounded-full px-4 text-sm ${
            option === language ? "bg-accent font-semibold text-white" : "text-ink hover:bg-paper"
          }`}
        >
          {NAMES[option]}
        </button>
      ))}
    </div>
  );
}
