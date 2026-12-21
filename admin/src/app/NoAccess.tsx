import { Link } from "react-router";

import { useT } from "../i18n/language";

/**
 * Visas när rollen inte får använda sidan, till exempel när en Dokumenterare går till en adress som bara är för Admin.
 * Backenden stoppar anropen oavsett, men användaren ska få en begriplig sida i stället för fel.
 */
export function NoAccess() {
  const t = useT();
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-2xl font-bold text-accent">{t("noAccess.title")}</h1>
      <p>{t("noAccess.text")}</p>
      <Link to="/" className="text-accent underline underline-offset-2 hover:text-accent-strong">
        {t("noAccess.back")}
      </Link>
    </div>
  );
}
