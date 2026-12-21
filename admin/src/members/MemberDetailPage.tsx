import { type FormEvent, useState } from "react";
import { Link, useParams } from "react-router";

import { useFailureText, useFormatDate, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { BUTTON_BASE, BUTTON_VARIANTS } from "../ui/buttonStyles";
import { Card } from "../ui/Card";
import { TextField } from "../ui/TextField";
import { MemberAuditLog } from "./MemberAuditLog";
import {
  type MemberDetails,
  useAddRole,
  useDeactivateMember,
  useMarkFifsFee,
  useMember,
  useSaveMember,
} from "./memberApi";

/**
 * En medlem (`/members/:id`, bara Admin): uppgifter, föreningsroller, moskéavgift via FIFS och ändringsloggen. Härifrån
 * redigeras, inaktiveras och aktiveras medlemmen. Medlemmar raderas aldrig.
 */
export function MemberDetailPage() {
  const { id = "" } = useParams();
  const member = useMember(id);
  const t = useT();

  if (member.isPending) {
    return <p role="status">{t("common.loading")}</p>;
  }
  if (member.isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert>{t("member.loadFailed")}</Alert>
        <Link to="/members" className="text-accent underline underline-offset-2">
          {t("member.back")}
        </Link>
      </div>
    );
  }
  return <MemberView member={member.data} />;
}

function MemberView({ member }: { member: MemberDetails }) {
  const t = useT();
  const name = `${member.firstName} ${member.lastName}`;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <Link to="/members" className="self-start text-sm text-accent underline underline-offset-2">
        {t("member.back")}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-accent">{name}</h1>
          <Badge tone={member.status === "ACTIVE" ? "green" : "grey"}>{t(`status.${member.status}`)}</Badge>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to={`/members/${member.id}/edit`} className={`${BUTTON_BASE} ${BUTTON_VARIANTS.secondary}`}>
            {t("member.edit")}
          </Link>
          {member.status === "ACTIVE" ? <Deactivate member={member} /> : <Activate member={member} />}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Details member={member} />
        <div className="flex flex-col gap-6">
          <Roles member={member} />
          <Fees member={member} />
        </div>
      </div>
      <MemberAuditLog memberId={member.id} />
    </div>
  );
}

/** Inaktivera i två steg: först en fråga, sedan knappen som gör det. */
function Deactivate({ member }: { member: MemberDetails }) {
  const t = useT();
  const failureText = useFailureText();
  const deactivate = useDeactivateMember(member.id);
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <Button variant="secondary" onClick={() => setAsking(true)}>
        {t("member.deactivate")}
      </Button>
    );
  }
  return (
    <div role="group" aria-label={t("member.deactivate")} className="flex flex-wrap items-center gap-3">
      <p className="text-sm">{t("member.deactivateQuestion", { name: `${member.firstName} ${member.lastName}` })}</p>
      {deactivate.isError ? <Alert>{failureText(deactivate.error.failure)}</Alert> : null}
      <Button onClick={() => deactivate.mutate()} disabled={deactivate.isPending}>
        {t("member.confirmDeactivate")}
      </Button>
      <Button variant="secondary" onClick={() => setAsking(false)}>
        {t("memberForm.cancel")}
      </Button>
    </div>
  );
}

/** Aktivera igen: samma uppgifter med status `ACTIVE` (`PUT /members/{id}`). */
function Activate({ member }: { member: MemberDetails }) {
  const t = useT();
  const failureText = useFailureText();
  const save = useSaveMember(member.id);
  return (
    <div className="flex flex-col gap-2">
      {save.isError ? <Alert>{failureText(save.error.failure)}</Alert> : null}
      <Button
        onClick={() =>
          save.mutate({
            firstName: member.firstName,
            lastName: member.lastName,
            birthDate: member.birthDate,
            homeMunicipality: member.homeMunicipality,
            address: member.address ?? undefined,
            memberSince: member.memberSince ?? undefined,
            guardianConsent: member.guardianConsent,
            status: "ACTIVE",
          })
        }
        disabled={save.isPending}
      >
        {t("member.activate")}
      </Button>
    </div>
  );
}

function Details({ member }: { member: MemberDetails }) {
  const t = useT();
  const formatDate = useFormatDate();
  const rows: [string, string][] = [
    [t("field.birthDate"), formatDate(member.birthDate)],
    [t("members.colAge"), t(`age.${member.ageGroup}`)],
    [t("field.homeMunicipality"), member.homeMunicipality],
    [t("field.address"), member.address ?? t("member.notGiven")],
    [t("field.memberSince"), member.memberSince ? formatDate(member.memberSince) : t("member.notGiven")],
    [t("field.guardianConsent"), member.guardianConsent ? t("member.yes") : t("member.no")],
  ];
  return (
    <Card aria-labelledby="uppgifter">
      <h2 id="uppgifter" className="text-lg font-bold text-accent">
        {t("member.details")}
      </h2>
      <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function Roles({ member }: { member: MemberDetails }) {
  const t = useT();
  const formatDate = useFormatDate();
  const failureText = useFailureText();
  const addRole = useAddRole(member.id);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    addRole.mutate(
      { title: title.trim(), startDate, endDate: endDate || undefined },
      {
        onSuccess: () => {
          setTitle("");
          setStartDate("");
          setEndDate("");
        },
      },
    );
  }

  return (
    <Card aria-labelledby="roller">
      <h2 id="roller" className="text-lg font-bold text-accent">
        {t("member.roles")}
      </h2>
      {member.roles.length === 0 ? (
        <p className="text-sm text-muted">{t("member.noRoles")}</p>
      ) : (
        <ul className="flex flex-col gap-2 text-sm">
          {member.roles.map((role) => (
            <li key={role.id} className="flex flex-wrap justify-between gap-2">
              <span className="font-semibold">{role.title}</span>
              <span className="text-muted">
                {role.endDate
                  ? t("member.rolePeriod", { start: formatDate(role.startDate), end: formatDate(role.endDate) })
                  : t("member.rolePeriodOpen", { start: formatDate(role.startDate) })}
              </span>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={onSubmit} className="flex flex-col gap-3 border-t border-card-line pt-4">
        {addRole.isError ? <Alert>{failureText(addRole.error.failure)}</Alert> : null}
        <TextField label={t("member.roleTitle")} value={title} onChange={(e) => setTitle(e.target.value)} required />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={t("member.roleStart")}
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
          <TextField
            label={`${t("member.roleEnd")} (${t("memberForm.optional")})`}
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary" className="self-start" disabled={addRole.isPending}>
          {t("member.addRole")}
        </Button>
      </form>
    </Card>
  );
}

function Fees({ member }: { member: MemberDetails }) {
  const t = useT();
  const formatDate = useFormatDate();
  const failureText = useFailureText();
  const markFee = useMarkFifsFee(member.id);
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const fees = [...member.fifsFees].sort((a, b) => b.year - a.year);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    markFee.mutate(Number(year));
  }

  return (
    <Card aria-labelledby="avgift">
      <h2 id="avgift" className="text-lg font-bold text-accent">
        {t("member.fees")}
      </h2>
      {fees.length === 0 ? (
        <p className="text-sm text-muted">{t("member.noFees")}</p>
      ) : (
        <ul className="flex flex-col gap-1 text-sm">
          {fees.map((fee) => (
            <li key={fee.year}>{t("member.feePaid", { year: String(fee.year), date: formatDate(fee.paidOn) })}</li>
          ))}
        </ul>
      )}
      <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3 border-t border-card-line pt-4">
        {markFee.isError ? <Alert>{failureText(markFee.error.failure)}</Alert> : null}
        <TextField
          label={t("member.feeYear")}
          type="number"
          inputMode="numeric"
          className="w-32"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          required
        />
        <Button type="submit" variant="secondary" disabled={markFee.isPending}>
          {t("member.markFee")}
        </Button>
      </form>
    </Card>
  );
}
