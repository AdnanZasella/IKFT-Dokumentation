import { useMemo, useState } from "react";
import { Link } from "react-router";

import { useSession } from "../app/session";
import { useLanguage, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { BUTTON_BASE, BUTTON_VARIANTS } from "../ui/buttonStyles";
import { IconGlyph } from "../ui/icons";
import { SelectField } from "../ui/SelectField";
import { TextField } from "../ui/TextField";
import { isAdminItem, type MemberListItem, useMembers } from "./memberApi";

const AGE_GROUPS = ["YOUNGER", "YOUTH", "OLDER"] as const;
type StatusFilter = "ACTIVE" | "INACTIVE" | "ALL";

/**
 * Medlemsregistret. Admin ser alla med hemkommun och status, kan filtrera och öppna en medlem. En Dokumenterare får
 * av backenden bara aktiva medlemmar med namn och åldersgrupp, och ser listan utan länkar.
 */
export function MembersPage() {
  const { data: session } = useSession();
  const isAdmin = session?.role === "ADMIN";
  const members = useMembers();
  const t = useT();
  const { language } = useLanguage();

  const [search, setSearch] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ACTIVE");

  const all = useMemo(() => members.data ?? [], [members.data]);
  const shown = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase(language);
    return all
      .filter((member) => !ageGroup || member.ageGroup === ageGroup)
      .filter((member) => !isAdminItem(member) || status === "ALL" || member.status === status)
      .filter((member) => !needle || searchText(member).toLocaleLowerCase(language).includes(needle))
      .sort((a, b) => fullName(a).localeCompare(fullName(b), language));
  }, [all, ageGroup, status, search, language]);

  const active = all.filter((member) => !isAdminItem(member) || member.status === "ACTIVE").length;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-accent">{t("nav.members")}</h1>
          {members.isSuccess ? (
            <p className="text-sm text-muted">
              {isAdmin
                ? t("members.summary", { active: String(active), inactive: String(all.length - active) })
                : t("members.summaryDocumenter", { active: String(active) })}
            </p>
          ) : null}
        </div>
        {isAdmin ? (
          <Link to="/members/new" className={`${BUTTON_BASE} ${BUTTON_VARIANTS.primary}`}>
            <IconGlyph name="plus" />
            {t("members.add")}
          </Link>
        ) : null}
      </div>

      <search
        aria-label={t("members.filters")}
        className="grid gap-4 rounded-2xl border border-card-line bg-surface p-5 md:grid-cols-[2fr_1fr_1fr]"
      >
        <TextField
          label={t("members.search")}
          type="search"
          placeholder={t("members.searchPlaceholder")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <SelectField
          label={t("members.filterAge")}
          value={ageGroup}
          onChange={(event) => setAgeGroup(event.target.value)}
          options={[
            { value: "", label: t("members.all") },
            ...AGE_GROUPS.map((group) => ({ value: group, label: t(`age.${group}`) })),
          ]}
        />
        {isAdmin ? (
          <SelectField
            label={t("members.filterStatus")}
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            options={[
              { value: "ACTIVE", label: t("status.ACTIVE") },
              { value: "INACTIVE", label: t("status.INACTIVE") },
              { value: "ALL", label: t("members.all") },
            ]}
          />
        ) : null}
      </search>

      {members.isPending ? (
        <p role="status">{t("common.loading")}</p>
      ) : members.isError ? (
        <div className="flex flex-col items-start gap-3">
          <Alert>{t("members.loadFailed")}</Alert>
          <Button variant="secondary" onClick={() => void members.refetch()}>
            {t("common.retry")}
          </Button>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-card-line bg-surface">
            <table className="w-full border-collapse text-start text-sm">
              <thead className="bg-paper/60 text-ink">
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">
                    {t("members.colName")}
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-semibold">
                    {t("members.colAge")}
                  </th>
                  {isAdmin ? (
                    <>
                      <th scope="col" className="px-4 py-3 text-start font-semibold">
                        {t("members.colMunicipality")}
                      </th>
                      <th scope="col" className="px-4 py-3 text-start font-semibold">
                        {t("members.colStatus")}
                      </th>
                    </>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {shown.map((member) => (
                  <tr key={member.id} className="border-t border-card-line">
                    <th scope="row" className="px-4 py-3 text-start font-semibold">
                      {isAdmin ? (
                        <Link
                          to={`/members/${member.id}`}
                          className="text-accent underline-offset-2 hover:underline"
                        >
                          {fullName(member)}
                        </Link>
                      ) : (
                        fullName(member)
                      )}
                    </th>
                    <td className="px-4 py-3">{t(`age.${member.ageGroup}`)}</td>
                    {isAdminItem(member) ? (
                      <>
                        <td className="px-4 py-3">{member.homeMunicipality}</td>
                        <td className="px-4 py-3">
                          <Badge tone={member.status === "ACTIVE" ? "green" : "grey"}>
                            {t(`status.${member.status}`)}
                          </Badge>
                        </td>
                      </>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 ? <p className="px-4 py-6 text-muted">{t("members.empty")}</p> : null}
          </div>
          <p className="text-sm text-muted" aria-live="polite">
            {t("members.showing", { count: String(shown.length), total: String(all.length) })}
          </p>
        </>
      )}
    </div>
  );
}

function fullName(member: MemberListItem): string {
  return `${member.firstName} ${member.lastName}`;
}

function searchText(member: MemberListItem): string {
  return isAdminItem(member) ? `${fullName(member)} ${member.homeMunicipality}` : fullName(member);
}
