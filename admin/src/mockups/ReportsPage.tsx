import { useState } from "react";

import { useFormatDate, useLanguage, useT } from "../i18n/language";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { SelectField } from "../ui/SelectField";
import { MockupAction } from "./MockupAction";
import { MockupPage } from "./MockupPage";
import { buildReport, type Report } from "./report";
import { useReasonText } from "./useReasonText";

const YEARS = [2026, 2025] as const;

/** Så många medlemmar i åldern 7–25 år kräver verksamhetsbidraget (docs/03). */
const MIN_GRANT_MEMBERS = 10;

/** Styrelsen i exemplet. I det riktiga systemet kommer den ur medlemmarnas föreningsroller. */
const BOARD = [
  { name: "Berit Exempelsson", roleKey: "meetings.chair" },
  { name: "Cemal Provsson", roleKey: "meetings.secretary" },
  { name: "Hassan Provsson", roleKey: "reports.treasurer" },
] as const;

/** Skiss av Fas 5: årets underlag för kommunens bidrag, med skälen till att något inte räknas. */
export function ReportsPage() {
  const t = useT();
  const [year, setYear] = useState<number>(YEARS[0]);
  const report = buildReport(year);

  return (
    <MockupPage titleKey="nav.reports" introKey="reports.intro" phase={5}>
      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-card-line bg-surface p-5">
        <div className="min-w-40">
          <SelectField
            label={t("reports.year")}
            value={String(year)}
            onChange={(event) => setYear(Number(event.target.value))}
            options={YEARS.map((value) => ({ value: String(value), label: String(value) }))}
          />
        </div>
        <p className="flex-1 text-sm text-muted">{t("reports.deadline")}</p>
      </div>
      {report.sessions.length === 0 ? (
        <p className="text-muted">{t("reports.empty", { year: String(year) })}</p>
      ) : (
        <ReportContent report={report} />
      )}
    </MockupPage>
  );
}

function ReportContent({ report }: { report: Report }) {
  const t = useT();
  const numbers = [
    [t("reports.sessions"), report.sessions.length],
    [t("sessions.counts"), report.countedSessions],
    [t("reports.occasions"), report.occasions],
    [t("nav.meetings"), report.meetings],
  ] as const;
  const enoughMembers = report.members.length >= MIN_GRANT_MEMBERS;

  return (
    <>
      <Card aria-labelledby="report-numbers">
        <h2 id="report-numbers" className="text-lg font-bold text-accent">
          {t("reports.numbers")}
        </h2>
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {numbers.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1 rounded-xl border border-card-line p-4">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-auto text-3xl font-bold text-accent">{value}</dd>
            </div>
          ))}
        </dl>
        <p className={enoughMembers ? "text-sm" : "text-sm font-semibold text-danger"}>
          {t(enoughMembers ? "reports.enoughMembers" : "reports.tooFewMembers", {
            count: String(report.members.length),
            min: String(MIN_GRANT_MEMBERS),
          })}
        </p>
        <p className="text-sm text-muted">{t("reports.limits")}</p>
        <div className="flex flex-wrap gap-4">
          <MockupAction>{t("reports.pdf")}</MockupAction>
          <MockupAction variant="secondary">{t("reports.csv")}</MockupAction>
        </div>
      </Card>
      <SessionTable report={report} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card aria-labelledby="report-members">
          <h2 id="report-members" className="text-lg font-bold text-accent">
            {t("reports.perMember")}
          </h2>
          <ul className="flex flex-col text-sm">
            {report.members.map(({ id, name, occasions }) => (
              <li key={id} className="flex justify-between gap-4 border-t border-card-line py-2">
                <span>{name}</span>
                <span className="font-semibold tabular-nums">{occasions}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card aria-labelledby="report-board">
          <h2 id="report-board" className="text-lg font-bold text-accent">
            {t("reports.board")}
          </h2>
          <ul className="flex flex-col text-sm">
            {BOARD.map(({ name, roleKey }) => (
              <li key={name} className="flex justify-between gap-4 border-t border-card-line py-2">
                <span className="font-semibold">{name}</span>
                <span className="text-muted">{t(roleKey)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

function SessionTable({ report }: { report: Report }) {
  const t = useT();
  const formatDate = useFormatDate();
  const { language } = useLanguage();
  const reasonText = useReasonText();
  const headers = [
    t("reports.number"),
    t("meetings.colDate"),
    t("sessions.group"),
    t("reports.occasionsShort"),
    t("groups.colGrant"),
  ];

  return (
    <Card aria-labelledby="report-sessions">
      <h2 id="report-sessions" className="text-lg font-bold text-accent">
        {t("nav.sessions")}
      </h2>
      <div
        className="overflow-x-auto rounded-xl border border-card-line"
        tabIndex={0}
        role="group"
        aria-label={t("nav.sessions")}
      >
        <table className="w-full min-w-[44rem] border-collapse text-start text-sm">
          <thead className="bg-paper/60">
            <tr>
              {headers.map((header) => (
                <th key={header} scope="col" className="px-4 py-3 text-start font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {report.sessions.map(({ number, session, reasons, occasions }) => (
              <tr key={session.id} className="border-t border-card-line align-top">
                <th scope="row" className="px-4 py-3 text-start font-semibold tabular-nums">
                  {number}
                </th>
                <td className="px-4 py-3">{formatDate(session.date)}</td>
                <td className="px-4 py-3">{session.group.name[language]}</td>
                <td className="px-4 py-3 tabular-nums">{occasions}</td>
                <td className="px-4 py-3">
                  <Badge tone={reasons.length === 0 ? "green" : "grey"}>
                    {t(reasons.length === 0 ? "sessions.counts" : "sessions.countsNot")}
                  </Badge>
                  {reasons.length > 0 ? (
                    <ul className="mt-1 list-disc ps-5">
                      {reasons.map((reason) => (
                        <li key={reason}>{reasonText(reason)}</li>
                      ))}
                    </ul>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
