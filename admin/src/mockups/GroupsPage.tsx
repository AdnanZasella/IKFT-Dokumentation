import { useState } from "react";

import { type Language, useLanguage, useT } from "../i18n/language";
import { Badge } from "../ui/Badge";
import { GRANT_RULES, type Group, GROUPS } from "./data";
import { MockupAction } from "./MockupAction";
import { MockupPage } from "./MockupPage";

const HEADERS = [
  "groups.colName",
  "groups.colSchedule",
  "groups.colLeader",
  "groups.colCategory",
  "groups.colGrant",
  "groups.colPublished",
] as const;

/** Skiss av Fas 2: Admin ser verksamheterna och väljer vilka som visas på hemsidan. */
export function GroupsPage() {
  const t = useT();
  const { language } = useLanguage();
  const [publishedIds, setPublishedIds] = useState<readonly string[]>(
    GROUPS.filter((group) => group.published).map(({ id }) => id),
  );

  const toggle = (id: string) =>
    setPublishedIds((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));

  return (
    <MockupPage
      titleKey="nav.groups"
      introKey="groups.intro"
      phase={2}
      action={<MockupAction>{t("groups.add")}</MockupAction>}
    >
      {/* relative håller kvar kryssrutornas dolda etiketter i rutan. Annars skrollar hela sidan i sidled på mobil. */}
      <div className="relative overflow-x-auto rounded-2xl border border-card-line bg-surface">
        <table className="w-full min-w-[56rem] border-collapse text-start text-sm">
          <thead className="bg-paper/60 text-ink">
            <tr>
              {HEADERS.map((key) => (
                <th key={key} scope="col" className="px-4 py-3 text-start font-semibold">
                  {t(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GROUPS.map((group) => {
              const name = group.name[language];
              return (
                <tr key={group.id} className="border-t border-card-line">
                  <th scope="row" className="px-4 py-3 text-start font-semibold">
                    {name}
                    <span className="block font-normal text-muted">{group.place[language]}</span>
                  </th>
                  <td className="px-4 py-3">
                    {weekdayName(group.schedule.weekday, language)} {group.schedule.start}–{group.schedule.end}
                  </td>
                  <td className="px-4 py-3">{group.leader}</td>
                  <td className="px-4 py-3">
                    <span className="block">{t(`category.${group.category}`)}</span>
                    {group.studyAssociation ? <Badge tone="yellow">{t("groups.studyAssociation")}</Badge> : null}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={canCount(group) ? "green" : "grey"}>
                      {t(canCount(group) ? "groups.canCount" : "sessions.countsNot")}
                    </Badge>
                  </td>
                  <td className="px-4 py-1">
                    <label className="flex size-11 cursor-pointer items-center justify-center">
                      <span className="sr-only">{t("groups.publish", { name })}</span>
                      <input
                        type="checkbox"
                        className="size-6 accent-accent"
                        checked={publishedIds.includes(group.id)}
                        onChange={() => toggle(group.id)}
                      />
                    </label>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-1 text-sm text-muted">
        <p aria-live="polite">
          {t("groups.publishedCount", { count: String(publishedIds.length), total: String(GROUPS.length) })}
        </p>
        <p>{t("groups.grantNote")}</p>
      </div>
    </MockupPage>
  );
}

/** Om verksamhetens sammankomster kan räknas. Varje sammankomst bedöms sedan för sig (tid, deltagare och ledare). */
function canCount(group: Group): boolean {
  return GRANT_RULES.categories.includes(group.category) && !group.studyAssociation;
}

/** Veckodagens namn med stor bokstav, för 1 (måndag) till 7 (söndag). */
function weekdayName(weekday: number, language: Language): string {
  // 2026-12-21 är en måndag.
  const date = new Date(Date.UTC(2026, 11, 20 + weekday));
  const name = new Intl.DateTimeFormat(language, { weekday: "long", timeZone: "UTC" }).format(date);
  return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
}
