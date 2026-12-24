import { useState } from "react";
import { Link, useSearchParams } from "react-router";

import { useFormatDate, useLanguage, useT } from "../i18n/language";
import { Button } from "../ui/Button";
import { BUTTON_BASE, BUTTON_VARIANTS } from "../ui/buttonStyles";
import { Card } from "../ui/Card";
import { SelectField } from "../ui/SelectField";
import { TextField } from "../ui/TextField";
import { ageGroupOn, LEADERS, personById, type Session, sessionReasons, SESSIONS, TODAY } from "./data";
import { MockupAction } from "./MockupAction";
import { MockupPage } from "./MockupPage";
import { useReasonText } from "./useReasonText";

/** Dagens sammankomster som inte är registrerade än. */
const PLANNED = SESSIONS.filter((session) => session.date === TODAY && session.status === "PLANNED");

/** Skiss av Fas 2: dokumenteraren bockar av närvaro och ser direkt om sammankomsten räknas för bidrag. */
export function AttendancePage() {
  const t = useT();
  const formatDate = useFormatDate();
  const { language } = useLanguage();
  // Vald sammankomst står i adressen, så att länkarna på Sammankomster leder rätt.
  const [params, setParams] = useSearchParams();
  const selected = PLANNED.find((session) => session.id === params.get("session")) ?? PLANNED[0];

  return (
    <MockupPage
      titleKey="sessions.register"
      introKey="attendance.intro"
      phase={2}
      action={
        <Link to="/sessions" className={`${BUTTON_BASE} ${BUTTON_VARIANTS.secondary}`}>
          {t("attendance.back")}
        </Link>
      }
    >
      {selected ? (
        <>
          <div className="grid items-end gap-4 rounded-2xl border border-card-line bg-surface p-5 md:grid-cols-2">
            <SelectField
              label={t("attendance.session")}
              value={selected.id}
              onChange={(event) => setParams({ session: event.target.value }, { replace: true })}
              options={PLANNED.map(({ id, group }) => ({ value: id, label: group.name[language] }))}
            />
            <p className="text-sm text-muted md:pb-3">
              {formatDate(selected.date)} · {selected.group.place[language]}
            </p>
          </div>
          {/* key gör att formuläret börjar om, utan avbockade deltagare, när en annan sammankomst väljs. Rullistan
              ligger utanför, så att den behåller fokus. */}
          <AttendanceForm key={selected.id} session={selected} />
        </>
      ) : null}
    </MockupPage>
  );
}

function AttendanceForm({ session }: { session: Session }) {
  const t = useT();
  const reasonText = useReasonText();
  const [presentIds, setPresentIds] = useState<readonly string[]>([]);
  const [start, setStart] = useState(session.start);
  const [end, setEnd] = useState(session.end);
  const [leader, setLeader] = useState(session.leader ?? "");

  const participants = session.group.participantIds.map(personById);
  const allPresent = presentIds.length === participants.length;
  const reasons = sessionReasons({ ...session, start, end: end || null, leader: leader || null, presentIds });

  const toggle = (id: string) =>
    setPresentIds((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));

  return (
    <>
      <div className="grid gap-4 rounded-2xl border border-card-line bg-surface p-5 md:grid-cols-[1fr_1fr_2fr]">
        <TextField
          label={t("attendance.start")}
          type="time"
          value={start}
          onChange={(event) => setStart(event.target.value)}
        />
        <TextField label={t("attendance.end")} type="time" value={end} onChange={(event) => setEnd(event.target.value)} />
        <SelectField
          label={t("attendance.leader")}
          value={leader}
          onChange={(event) => setLeader(event.target.value)}
          options={[
            { value: "", label: t("sessions.noLeader") },
            ...LEADERS.map((name) => ({ value: name, label: name })),
          ]}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <Card>
          <fieldset className="flex min-w-0 flex-col gap-4">
            <legend className="float-start text-lg font-bold text-accent">
              {t("attendance.participants", { count: String(participants.length) })}
            </legend>
            <Button
              variant="secondary"
              className="self-start text-sm"
              onClick={() => setPresentIds(allPresent ? [] : participants.map(({ id }) => id))}
            >
              {t(allPresent ? "attendance.unmarkAll" : "attendance.markAll")}
            </Button>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {participants.map(({ id, name, birthDate }) => (
                <label
                  key={id}
                  className="flex min-h-14 cursor-pointer items-center gap-4 rounded-xl border border-card-line px-4 py-2 has-checked:border-accent has-checked:bg-[#eef4f0]"
                >
                  <input
                    type="checkbox"
                    className="size-6 shrink-0 accent-accent"
                    checked={presentIds.includes(id)}
                    onChange={() => toggle(id)}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="font-semibold">{name}</span>{" "}
                    <span className="text-sm text-muted">{t(`age.${ageGroupOn(birthDate, session.date)}`)}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card aria-labelledby="attendance-summary" className="lg:sticky lg:top-6">
          <h2 id="attendance-summary" className="text-lg font-bold text-accent">
            {t("attendance.summary")}
          </h2>
          <p className="text-2xl font-bold text-accent">
            {t("attendance.present", { count: String(presentIds.length), total: String(participants.length) })}
          </p>
          {reasons.length === 0 ? (
            <p className="rounded-xl bg-[#e3efe7] px-4 py-3 font-semibold text-[#1d5b3f]">{t("attendance.meets")}</p>
          ) : (
            <div className="flex flex-col gap-2 rounded-xl bg-reminder px-4 py-3 text-reminder-ink">
              <p className="font-semibold">{t("attendance.meetsNot")}</p>
              <ul className="list-disc ps-5 text-sm">
                {reasons.map((reason) => (
                  <li key={reason}>{reasonText(reason)}</li>
                ))}
              </ul>
              <p className="text-sm">{t("attendance.stillSaved")}</p>
            </div>
          )}
          <p className="text-sm text-muted">{t("attendance.rulesNote")}</p>
          <MockupAction className="w-full">{t("attendance.save")}</MockupAction>
        </Card>
      </div>
    </>
  );
}
