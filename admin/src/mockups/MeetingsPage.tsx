import { useState } from "react";
import { Link } from "react-router";

import { useFormatDate, useLanguage, useT } from "../i18n/language";
import { Badge } from "../ui/Badge";
import { SelectField } from "../ui/SelectField";
import { MEETING_TYPES, MEETINGS } from "./meetingsData";
import { MockupAction } from "./MockupAction";
import { MockupPage } from "./MockupPage";

const HEADERS = [
  "meetings.colDate",
  "meetings.type",
  "meetings.colPlace",
  "meetings.colDecisions",
  "meetings.colMinutes",
] as const;

/** Skiss av Fas 3: listan över styrelsemöten, årsmöten och medlemsmöten. */
export function MeetingsPage() {
  const t = useT();
  const formatDate = useFormatDate();
  const { language } = useLanguage();
  const [type, setType] = useState("");
  const shown = MEETINGS.filter((meeting) => !type || meeting.type === type);

  return (
    <MockupPage
      titleKey="nav.meetings"
      introKey="meetings.intro"
      phase={3}
      action={<MockupAction>{t("meetings.add")}</MockupAction>}
    >
      <div className="max-w-md rounded-2xl border border-card-line bg-surface p-5">
        <SelectField
          label={t("meetings.type")}
          value={type}
          onChange={(event) => setType(event.target.value)}
          options={[
            { value: "", label: t("sessions.all") },
            ...MEETING_TYPES.map((value) => ({ value, label: t(`meetings.type.${value}`) })),
          ]}
        />
      </div>
      {shown.length === 0 ? (
        <p className="text-muted">{t("meetings.empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-card-line bg-surface">
          <table className="w-full min-w-[40rem] border-collapse text-start text-sm">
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
              {shown.map((meeting) => (
                <tr key={meeting.id} className="border-t border-card-line">
                  <th scope="row" className="px-4 py-3 text-start font-semibold">
                    <Link to={`/meetings/${meeting.id}`} className="text-accent underline underline-offset-2">
                      {formatDate(meeting.date)}
                    </Link>
                  </th>
                  <td className="px-4 py-3">{t(`meetings.type.${meeting.type}`)}</td>
                  <td className="px-4 py-3">{meeting.place[language]}</td>
                  <td className="px-4 py-3">{meeting.decisions.length}</td>
                  <td className="px-4 py-3">
                    <Badge tone={meeting.adjusted ? "green" : "yellow"}>
                      {t(meeting.adjusted ? "meetings.adjusted" : "meetings.notAdjusted")}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </MockupPage>
  );
}
