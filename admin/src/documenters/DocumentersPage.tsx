import { type FormEvent, useMemo, useState } from "react";

import { useFailureText, useFormatDate, useT } from "../i18n/language";
import { isAdminItem, useMembers } from "../members/memberApi";
import { type CurrentAssignment, useCurrentAssignment } from "../overview/useCurrentAssignment";
import { Alert } from "../ui/Alert";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { initials } from "../ui/initials";
import { Notice } from "../ui/Notice";
import { SelectField } from "../ui/SelectField";
import { TextField } from "../ui/TextField";
import { type Appointment, useAppointOrdinary, useAppointTemporary, useEndTemporary } from "./documenterApi";

const TYPE_KEYS = { ORDINARY: "assignment.ORDINARY", TEMPORARY: "assignment.TEMPORARY" } as const;

/** Dagens datum i webbläsarens tidszon (`YYYY-MM-DD`), bara som hjälp i datumfälten. Backenden avgör vad som gäller. */
function today(): string {
  return new Date().toLocaleDateString("sv-SE");
}

/**
 * Dokumenterare (`/documenters`, bara Admin): vem som är aktiv i dag, påminnelsen om nästa år, och att utse ordinarie
 * och tillfällig dokumenterare eller avsluta ett tillfälligt uppdrag. Backenden har ingen lista över tidigare uppdrag,
 * så den visas inte (docs/08-frontend.md).
 */
export function DocumentersPage() {
  const t = useT();
  const current = useCurrentAssignment();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-accent">{t("nav.documenters")}</h1>
        <p className="max-w-3xl text-sm text-muted">{t("documenters.intro")}</p>
      </div>
      {current.isPending ? (
        <p role="status">{t("common.loading")}</p>
      ) : current.isError ? (
        <div className="flex flex-col items-start gap-3">
          <Alert>{t("documenters.loadFailed")}</Alert>
          <Button variant="secondary" onClick={() => void current.refetch()}>
            {t("common.retry")}
          </Button>
        </div>
      ) : (
        <>
          <ActiveToday assignment={current.data} />
          {current.data.reminder === true ? (
            <Notice>
              <strong className="font-semibold">{t("documenters.reminder")}</strong>{" "}
              {t("documenters.reminderText")}
            </Notice>
          ) : null}
        </>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <AppointForm kind="ORDINARY" />
        <AppointForm kind="TEMPORARY" />
      </div>
    </div>
  );
}

function ActiveToday({ assignment }: { assignment: CurrentAssignment }) {
  const t = useT();
  const formatDate = useFormatDate();

  return (
    <section
      aria-labelledby="aktiv-i-dag"
      className="on-dark flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-accent px-6 py-5 text-white"
    >
      <div className="flex items-center gap-4">
        {assignment.assigned && initials(assignment.memberName) ? (
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gold text-lg font-bold text-accent"
          >
            {initials(assignment.memberName)}
          </span>
        ) : null}
        <div className="flex flex-col gap-0.5">
          <h2 id="aktiv-i-dag" className="text-sm font-semibold text-gold-light">
            {t("documenters.activeToday")}
          </h2>
          {assignment.assigned ? (
            <>
              <p className="text-xl font-bold">{assignment.memberName ?? t("overview.unknownName")}</p>
              {assignment.type && assignment.endDate ? (
                <p className="text-sm text-on-accent">
                  {/* En hel text per typ, så att böjningen blir rätt: "Tillfälligt uppdrag", "مهمة مؤقتة". */}
                  {t(`documenters.period.${assignment.type}`, { end: formatDate(assignment.endDate) })}
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-lg font-semibold">{t("documenters.none")}</p>
          )}
        </div>
      </div>
      {assignment.type === "TEMPORARY" ? (
        <EndTemporary />
      ) : (
        <span className="rounded-full bg-accent-strong px-3 py-1 text-sm font-semibold">
          {t("documenters.noTemporary")}
        </span>
      )}
    </section>
  );
}

/** Avsluta det tillfälliga uppdraget i två steg, som att inaktivera en medlem. */
function EndTemporary() {
  const t = useT();
  const failureText = useFailureText();
  const end = useEndTemporary();
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <Button variant="gold" onClick={() => setAsking(true)}>
        {t("documenters.endTemporary")}
      </Button>
    );
  }
  return (
    <div role="group" aria-label={t("documenters.endTemporary")} className="flex max-w-md flex-col gap-3">
      <p className="text-sm text-on-accent">{t("documenters.endTemporaryQuestion")}</p>
      {end.isError ? <Alert>{failureText(end.error.failure)}</Alert> : null}
      <div className="flex flex-wrap gap-3">
        <Button variant="gold" onClick={() => end.mutate()} disabled={end.isPending}>
          {t("documenters.confirmEnd")}
        </Button>
        <Button variant="secondary" onClick={() => setAsking(false)}>
          {t("memberForm.cancel")}
        </Button>
      </div>
    </div>
  );
}

/** Formuläret för att utse ordinarie (medlem och startdatum) eller tillfällig dokumenterare (medlem och slutdatum). */
function AppointForm({ kind }: { kind: "ORDINARY" | "TEMPORARY" }) {
  const t = useT();
  const failureText = useFailureText();
  const formatDate = useFormatDate();
  const members = useMembers();
  const ordinary = useAppointOrdinary();
  const temporary = useAppointTemporary();
  const [memberId, setMemberId] = useState("");
  const [date, setDate] = useState("");
  const [appointed, setAppointed] = useState<Appointment | null>(null);

  const mutation = kind === "ORDINARY" ? ordinary : temporary;
  const isOrdinary = kind === "ORDINARY";
  const headingId = isOrdinary ? "utse-ordinarie" : "utse-tillfallig";

  // Bara aktiva medlemmar kan utses. Backenden avvisar en inaktiv med 400 oavsett.
  const options = useMemo(
    () =>
      (members.data ?? [])
        .filter((member) => !isAdminItem(member) || member.status === "ACTIVE")
        .map((member) => ({ value: member.id, label: `${member.firstName} ${member.lastName}` }))
        .sort((a, b) => a.label.localeCompare(b.label, "sv")),
    [members.data],
  );

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setAppointed(null);
    const onSuccess = (appointment: Appointment) => {
      setAppointed(appointment);
      setMemberId("");
      setDate("");
    };
    if (isOrdinary) {
      ordinary.mutate({ memberId, startDate: date }, { onSuccess });
    } else {
      temporary.mutate({ memberId, endDate: date }, { onSuccess });
    }
  }

  return (
    <Card aria-labelledby={headingId}>
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-lg font-bold text-accent">
          {t(isOrdinary ? "documenters.ordinaryTitle" : "documenters.temporaryTitle")}
        </h2>
        <p className="text-sm text-muted">{t(isOrdinary ? "documenters.ordinaryText" : "documenters.temporaryText")}</p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {mutation.isError ? <Alert>{failureText(mutation.error.failure)}</Alert> : null}
        <SelectField
          label={t("documenters.member")}
          value={memberId}
          onChange={(event) => setMemberId(event.target.value)}
          required
          options={[{ value: "", label: t("documenters.chooseMember") }, ...options]}
        />
        <TextField
          label={t(isOrdinary ? "documenters.startDate" : "documenters.endDate")}
          type="date"
          min={today()}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
        <Button type="submit" variant={isOrdinary ? "primary" : "secondary"} disabled={mutation.isPending}>
          {t(isOrdinary ? "documenters.appointOrdinary" : "documenters.appointTemporary")}
        </Button>
        {appointed ? (
          <p role="status" className="flex flex-wrap items-center gap-2 text-sm">
            <Badge tone="green">{t(TYPE_KEYS[appointed.type])}</Badge>
            {t("documenters.appointed", {
              name: appointed.memberName,
              type: t(TYPE_KEYS[appointed.type]).toLocaleLowerCase("sv"),
              start: formatDate(appointed.startDate),
              end: formatDate(appointed.endDate),
            })}
          </p>
        ) : null}
      </form>
    </Card>
  );
}
