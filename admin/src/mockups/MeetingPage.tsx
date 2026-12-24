import { Link, useParams } from "react-router";

import { useFormatDate, useLanguage, useT } from "../i18n/language";
import { Badge } from "../ui/Badge";
import { BUTTON_BASE, BUTTON_VARIANTS } from "../ui/buttonStyles";
import { Card } from "../ui/Card";
import { MEETINGS } from "./meetingsData";
import { MockupAction } from "./MockupAction";
import { MockupPage } from "./MockupPage";

/** Skiss av Fas 3: ett möte med protokoll, närvarande, beslut och bilagor. */
export function MeetingPage() {
  const t = useT();
  const formatDate = useFormatDate();
  const { language } = useLanguage();
  const { id } = useParams();
  const meeting = MEETINGS.find((candidate) => candidate.id === id);

  const back = (
    <Link to="/meetings" className={`${BUTTON_BASE} ${BUTTON_VARIANTS.secondary}`}>
      {t("meetings.back")}
    </Link>
  );

  if (!meeting) {
    return (
      <MockupPage titleKey="nav.meetings" introKey="meetings.notFound" phase={3} action={back}>
        {null}
      </MockupPage>
    );
  }

  const details = [
    [t("meetings.colDate"), formatDate(meeting.date)],
    [t("meetings.colPlace"), meeting.place[language]],
    [t("meetings.chair"), meeting.chair],
    [t("meetings.secretary"), meeting.secretary],
    [t("meetings.adjuster"), meeting.adjuster],
  ] as const;

  return (
    <MockupPage titleKey={`meetings.type.${meeting.type}`} introKey="meetings.detailIntro" phase={3} action={back}>
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="flex flex-col gap-6">
          <Card aria-labelledby="meeting-minutes">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="meeting-minutes" className="text-lg font-bold text-accent">
                {t("meetings.colMinutes")}
              </h2>
              <Badge tone={meeting.adjusted ? "green" : "yellow"}>
                {t(meeting.adjusted ? "meetings.adjusted" : "meetings.notAdjusted")}
              </Badge>
            </div>
            <p>{meeting.notes[language]}</p>
            <MockupAction variant="secondary" className="self-start">
              {t("meetings.edit")}
            </MockupAction>
          </Card>
          <Card aria-labelledby="meeting-decisions">
            <h2 id="meeting-decisions" className="text-lg font-bold text-accent">
              {t("meetings.colDecisions")}
            </h2>
            <ol className="flex list-decimal flex-col gap-2 ps-5">
              {meeting.decisions.map((decision) => (
                <li key={decision.sv}>{decision[language]}</li>
              ))}
            </ol>
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <Card aria-labelledby="meeting-details">
            <h2 id="meeting-details" className="text-lg font-bold text-accent">
              {t("meetings.details")}
            </h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card aria-labelledby="meeting-attendees">
            <h2 id="meeting-attendees" className="text-lg font-bold text-accent">
              {t("meetings.attendees", { count: String(meeting.attendees.length) })}
            </h2>
            <ul className="flex flex-col gap-1 text-sm">
              {meeting.attendees.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </Card>
          <Card aria-labelledby="meeting-attachments">
            <h2 id="meeting-attachments" className="text-lg font-bold text-accent">
              {t("meetings.attachments")}
            </h2>
            {meeting.attachments.length === 0 ? (
              <p className="text-sm text-muted">{t("meetings.noAttachments")}</p>
            ) : (
              <ul className="flex flex-col gap-1 text-sm">
                {meeting.attachments.map((file) => (
                  <li key={file}>
                    <bdi>{file}</bdi>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-sm text-muted">{t("meetings.attachmentsNote")}</p>
          </Card>
        </div>
      </div>
    </MockupPage>
  );
}
