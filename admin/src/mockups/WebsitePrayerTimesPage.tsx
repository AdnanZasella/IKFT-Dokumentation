import { useState } from "react";

import { useFormatDate, useT } from "../i18n/language";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { MockupAction } from "./MockupAction";
import { MockupPage } from "./MockupPage";
import { checkPrayerRows, EXAMPLE_DAYS, EXAMPLE_FILES, PRAYER_COLUMNS } from "./prayerImport";
import { WebsiteTabs } from "./WebsiteTabs";

type ExampleFile = keyof typeof EXAMPLE_FILES;

/**
 * Skiss av Fas 4: importen av årets bönetider. Skissen läser ingen riktig fil. Två exempelfiler visar hur
 * förhandsgranskningen ser ut med och utan fel.
 */
export function WebsitePrayerTimesPage() {
  const t = useT();
  const [file, setFile] = useState<ExampleFile | null>(null);

  return (
    <MockupPage titleKey="website.prayerTitle" introKey="website.prayerIntro" phase={4}>
      <WebsiteTabs />
      <Card aria-labelledby="import-heading">
        <h2 id="import-heading" className="text-lg font-bold text-accent">
          {t("website.importTitle")}
        </h2>
        <p className="text-sm text-muted">{t("website.importText")}</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setFile("invalid")}>
            {t("website.showInvalid")}
          </Button>
          <Button variant="secondary" onClick={() => setFile("valid")}>
            {t("website.showValid")}
          </Button>
        </div>
      </Card>
      {/* key gör att texten "Inget sparades" försvinner när den andra filen visas. */}
      {file ? <Preview key={file} file={file} /> : null}
    </MockupPage>
  );
}

function Preview({ file }: { file: ExampleFile }) {
  const t = useT();
  const formatDate = useFormatDate();
  const rows = EXAMPLE_FILES[file];
  const { errors, missingDays } = checkPrayerRows(rows, EXAMPLE_DAYS);
  const valid = missingDays.length === 0 && errors.every((error) => error === null);

  return (
    <Card aria-labelledby="preview-heading">
      <h2 id="preview-heading" className="text-lg font-bold text-accent">
        {t("website.preview")}
      </h2>
      {valid ? (
        <p>{t("website.fileValid", { count: String(rows.length) })}</p>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-danger">
            {t("website.fileInvalid", { count: String(errors.filter(Boolean).length) })}
          </p>
          {missingDays.length > 0 ? (
            <p>{t("website.missingDays", { days: missingDays.map(formatDate).join(", ") })}</p>
          ) : null}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-card-line" tabIndex={0} role="group" aria-label={t("website.preview")}>
        <table className="w-full min-w-[52rem] border-collapse text-start text-sm tabular-nums">
          <thead className="bg-paper/60">
            <tr>
              <th scope="col" className="px-3 py-2.5 text-start font-semibold">
                {t("meetings.colDate")}
              </th>
              {PRAYER_COLUMNS.map((column) => (
                <th key={column} scope="col" className="px-3 py-2.5 text-start font-semibold">
                  {t(`prayer.${column}`)}
                </th>
              ))}
              <th scope="col" className="px-3 py-2.5 text-start font-semibold">
                {t("website.check")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const error = errors[index];
              return (
                <tr key={index} className={`border-t border-card-line ${error ? "bg-danger-surface" : ""}`}>
                  <th scope="row" className="px-3 py-2.5 text-start font-semibold">
                    {formatDate(row.date)}
                  </th>
                  {PRAYER_COLUMNS.map((column) => (
                    <td key={column} className="px-3 py-2.5">
                      {row[column]}
                    </td>
                  ))}
                  <td className="px-3 py-2.5">
                    {error ? (
                      <span className="font-semibold text-danger">{t(`website.error.${error}`)}</span>
                    ) : (
                      <Badge tone="green">{t("website.rowOk")}</Badge>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">{t(valid ? "website.confirmText" : "website.fixText")}</p>
      <MockupAction className="self-start" disabled={!valid}>
        {t("website.confirm")}
      </MockupAction>
    </Card>
  );
}
