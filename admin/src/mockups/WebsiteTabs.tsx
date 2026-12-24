import { NavLink } from "react-router";

import { useT } from "../i18n/language";

const TABS = [
  { to: "/website", labelKey: "website.prayerTimes" },
  { to: "/website/articles", labelKey: "website.articles" },
] as const;

/** Länkarna mellan delarna av sektionen Hemsidan. */
export function WebsiteTabs() {
  const t = useT();
  return (
    <nav aria-label={t("website.parts")}>
      <ul className="flex flex-wrap gap-2">
        {TABS.map(({ to, labelKey }) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                `inline-flex min-h-11 items-center rounded-full border px-4 font-semibold ${
                  isActive ? "border-accent bg-accent text-white" : "border-line bg-surface hover:bg-paper"
                }`
              }
            >
              {t(labelKey)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
