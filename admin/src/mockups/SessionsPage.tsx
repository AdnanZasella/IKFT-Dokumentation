import { useState } from "react";
import { Link } from "react-router";

import { useFormatDate, useLanguage, useT } from "../i18n/language";
import { Badge } from "../ui/Badge";
import { BUTTON_BASE, BUTTON_VARIANTS } from "../ui/buttonStyles";
import { Card } from "../ui/Card";
import { SelectField } from "../ui/SelectField";
import { GROUPS, type Session, sessionReasons, SESSIONS, type SessionStatus, TODAY } from "./data";
import { MockupPage } from "./MockupPage";
import { useReasonText } from "./useReasonText";

const STATUSES: readonly SessionStatus[] = ["PLANNED", "COMPLETED", "CANCELLED"];
const STATUS_TONES = { PLANNED: "yellow", COMPLETED: "green", CANCELLED: "grey" } as const;

/** Skiss av Fas 2: dagens och tidigare sammankomster, med skälen till att en sammankomst inte räknas för bidrag. */
export function SessionsPage() {
  const t = useT();
  const formatDate = useFormatDate();
  const { language } = useLanguage();
  const [groupId, setGroupId] = useState("");
  const [status, setStatus] = useState("");

  const shown = SESSIONS.filter(
    (session) => (!groupId || session.group.id === groupId) && (!status || session.status === status),
  );

  return (
    <MockupPage
      titleKey="nav.sessions"
      introKey="sessions.intro"
      phase={2}
      action={
        <Link to="/sessions/attendance" className={`${BUTTON_BASE} ${BUTTON_VARIANTS.primary}`}>
          {t("sessions.register")}
        </Link>
      }
    >
      <search
        aria-label={t("sessions.filters")}
        className="grid gap-4 rounded-2xl border border-card-line bg-surface p-5 md:grid-cols-2"
      >
        <SelectField
          label={t("sessions.group")}
          value={groupId}
          onChange={(event) => setGroupId(event.target.value)}
          options={[
            { value: "", label: t("sessions.all") },
            ...GROUPS.map((group) => ({ value: group.id, label: group.name[language] })),
          ]}
        />
        <SelectField
          label={t("sessions.status")}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={[
            { value: "", label: t("sessions.all") },
            ...STATUSES.map((value) => ({ value, label: t(`sessions.status.${value}`) })),
          ]}
        />
      </search>
      <SessionList
        id="sessions-today"
        title={t("sessions.today", { date: formatDate(TODAY) })}
        sessions={shown.filter((session) => session.date === TODAY)}
      />
      <SessionList
        id="sessions-earlier"
        title={t("sessions.earlier")}
        sessions={shown.filter((session) => session.date !== TODAY)}
      />
    </MockupPage>
  );
}

function SessionList({ id, title, sessions }: { id: string; title: string; sessions: readonly Session[] }) {
  const t = useT();
  return (
    <Card aria-labelledby={id}>
      <h2 id={id} className="text-lg font-bold text-accent">
        {title}
      </h2>
      {sessions.length === 0 ? (
        <p className="text-muted">{t("sessions.empty")}</p>
      ) : (
        <ul className="flex flex-col">
          {sessions.map((session) => (
            <SessionRow key={session.id} session={session} />
          ))}
        </ul>
      )}
    </Card>
  );
}

function SessionRow({ session }: { session: Session }) {
  const t = useT();
  const formatDate = useFormatDate();
  const { language } = useLanguage();
  const reasonText = useReasonText();
  const name = session.group.name[language];
  // Bara en genomförd sammankomst bedöms. En planerad eller inställd har ingen närvaro att räkna.
  const completed = session.status === "COMPLETED";
  const reasons = completed ? sessionReasons(session) : [];

  return (
    <li
      aria-label={`${name}, ${formatDate(session.date)}`}
      className="flex flex-col gap-3 border-t border-card-line py-4 md:flex-row md:items-start md:gap-6"
    >
      <div className="flex shrink-0 flex-col md:w-40">
        <span className="font-bold text-accent tabular-nums">
          {session.start}–{session.end}
        </span>
        {session.date === TODAY ? null : <span className="text-sm text-muted">{formatDate(session.date)}</span>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold">{name}</span>
        <span className="text-sm text-muted">
          {session.group.place[language]}
          {" · "}
          {session.leader ? t("sessions.leader", { name: session.leader }) : t("sessions.noLeader")}
          {completed ? ` · ${t("sessions.participants", { count: String(session.presentIds.length) })}` : null}
        </span>
        {reasons.length > 0 ? (
          <ul className="mt-2 list-disc ps-5 text-sm">
            {reasons.map((reason) => (
              <li key={reason}>{reasonText(reason)}</li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={STATUS_TONES[session.status]}>{t(`sessions.status.${session.status}`)}</Badge>
        {completed ? (
          <Badge tone={reasons.length === 0 ? "green" : "grey"}>
            {t(reasons.length === 0 ? "sessions.counts" : "sessions.countsNot")}
          </Badge>
        ) : null}
        {session.status === "PLANNED" ? (
          <Link
            to={`/sessions/attendance?session=${session.id}`}
            aria-label={t("sessions.registerFor", { name })}
            className={`${BUTTON_BASE} ${BUTTON_VARIANTS.secondary} text-sm`}
          >
            {t("sessions.register")}
          </Link>
        ) : null}
      </div>
    </li>
  );
}
