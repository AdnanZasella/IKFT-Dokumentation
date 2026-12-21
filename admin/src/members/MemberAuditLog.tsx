import { useFormatDate, useFormatDateTime, useLanguage, useT } from "../i18n/language";
import type { MessageKey } from "../i18n/sv";
import { roleLabel } from "../app/navigation";
import { Alert } from "../ui/Alert";
import { Card } from "../ui/Card";
import { type AuditEntry, useMemberAuditLog } from "./memberApi";

/** Fälten som backenden loggar för en medlem, med sina namn i översättningsfilerna. */
const FIELD_KEYS: Record<string, MessageKey> = {
  firstName: "field.firstName",
  lastName: "field.lastName",
  birthDate: "field.birthDate",
  address: "field.address",
  homeMunicipality: "field.homeMunicipality",
  memberSince: "field.memberSince",
  guardianConsent: "field.guardianConsent",
  status: "field.status",
  role: "field.role",
  fifsFee: "field.fifsFee",
};

/**
 * Ändringsloggen för en medlem (`GET /audit-log?entity=MEMBER&id=`). Backenden loggar bara födelsedatum, hemkommun,
 * status, roller och avgift med värden. Övriga fält visas bara som ändrade.
 */
export function MemberAuditLog({ memberId }: { memberId: string }) {
  const log = useMemberAuditLog(memberId);
  const t = useT();
  const formatDateTime = useFormatDateTime();

  return (
    <Card aria-labelledby="andringslogg">
      <h2 id="andringslogg" className="text-lg font-bold text-accent">
        {t("member.log")}
      </h2>
      {log.isPending ? (
        <p role="status">{t("common.loading")}</p>
      ) : log.isError ? (
        <Alert>{t("member.logFailed")}</Alert>
      ) : log.data.length === 0 ? (
        <p className="text-sm text-muted">{t("member.noLog")}</p>
      ) : (
        <ol className="flex flex-col">
          {log.data.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1 border-t border-card-line py-3 first:border-t-0">
              <p className="flex flex-wrap gap-x-3 text-sm">
                <span className="font-semibold">{t(`audit.${entry.action}`)}</span>
                <time dateTime={entry.createdAt} className="text-muted">
                  {formatDateTime(entry.createdAt)}
                </time>
                <By entry={entry} />
              </p>
              <Changes entry={entry} />
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

function By({ entry }: { entry: AuditEntry }) {
  const t = useT();
  const { language } = useLanguage();
  const who = entry.holderName ?? (entry.accountRole ? roleLabel(entry.accountRole, language) : null);
  return who ? <span className="text-muted">{t("member.logBy", { name: who })}</span> : null;
}

function Changes({ entry }: { entry: AuditEntry }) {
  const t = useT();
  const formatDate = useFormatDate();
  if (entry.changes.length === 0) {
    return null;
  }

  const value = (field: string, raw: string) => {
    if (field === "status" && (raw === "ACTIVE" || raw === "INACTIVE")) {
      return t(`status.${raw}`);
    }
    return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? formatDate(raw) : raw;
  };

  return (
    <ul className="flex flex-col gap-0.5 text-sm text-ink">
      {entry.changes.map((change) => {
        const key = FIELD_KEYS[change.field];
        const field = key ? t(key) : change.field;
        const { before, after } = change;
        const text =
          after == null && before == null
            ? t("audit.changed", { field })
            : before == null
              ? t("audit.set", { field, after: value(change.field, after ?? "") })
              : t("audit.fromTo", {
                  field,
                  before: value(change.field, before),
                  after: value(change.field, after ?? ""),
                });
        return <li key={change.field}>{text}</li>;
      })}
    </ul>
  );
}
