import { Link } from "react-router";

import { useSession } from "../app/session";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { BUTTON_BASE, BUTTON_VARIANTS } from "../ui/buttonStyles";
import { useFormatDate, useT } from "../i18n/language";
import { Card } from "../ui/Card";
import { initials } from "../ui/initials";
import { Notice } from "../ui/Notice";
import { type CurrentAssignment, useCurrentAssignment } from "./useCurrentAssignment";

const TYPE_KEYS = { ORDINARY: "assignment.ORDINARY", TEMPORARY: "assignment.TEMPORARY" } as const;

/**
 * Startsidan efter inloggningen: en hälsning, vem som är aktiv dokumenterare i dag, och för Admin en påminnelse när
 * nästa års dokumenterare inte är utsedd. Backenden avgör när påminnelsen ska visas (från 1 december, konfigurerbart)
 * och skickar den bara till Admin.
 */
export function OverviewPage() {
  const current = useCurrentAssignment();
  const t = useT();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <h1 className="text-2xl font-bold text-accent">{t("nav.overview")}</h1>
      <Welcome />
      {current.isPending ? (
        <p role="status">{t("common.loading")}</p>
      ) : current.isError ? (
        <div className="flex flex-col items-start gap-3">
          <Alert>{t("overview.loadFailed")}</Alert>
          <Button variant="secondary" onClick={() => void current.refetch()}>
            {t("common.retry")}
          </Button>
        </div>
      ) : (
        <>
          {current.data.reminder === true ? (
            <Notice
              action={
                <Link to="/documenters" className={`${BUTTON_BASE} ${BUTTON_VARIANTS.primary} text-sm`}>
                  {t("overview.appoint")}
                </Link>
              }
            >
              <strong className="block font-semibold">{t("overview.reminderTitle")}</strong>
              {t("overview.reminderText")}
            </Notice>
          ) : null}
          <ActiveDocumenter assignment={current.data} />
        </>
      )}
    </div>
  );
}

/** Det mörkgröna hälsningskortet överst, med förnamnet på den som är inloggad. */
function Welcome() {
  const { data: session } = useSession();
  const t = useT();
  const firstName = session?.holderName?.trim().split(/\s+/)[0];

  return (
    <div className="flex flex-col gap-2 rounded-[18px] bg-accent px-6 py-7 text-white md:px-8">
      <p className="text-sm font-semibold text-gold-light">{t("common.association")}</p>
      <p className="text-2xl leading-tight font-bold md:text-3xl">
        {firstName ? t("overview.welcomeName", { name: firstName }) : t("overview.welcome")}
      </p>
      <p className="max-w-2xl text-base leading-relaxed text-on-accent">{t("overview.intro")}</p>
    </div>
  );
}

function ActiveDocumenter({ assignment }: { assignment: CurrentAssignment }) {
  const t = useT();
  const formatDate = useFormatDate();

  return (
    <Card aria-labelledby="aktiv-dokumenterare" className="max-w-xl">
      <h2 id="aktiv-dokumenterare" className="text-lg font-bold text-accent">
        {t("overview.activeDocumenter")}
      </h2>
      {assignment.assigned ? (
        <div className="flex items-center gap-4">
          {initials(assignment.memberName) ? (
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-white"
            >
              {initials(assignment.memberName)}
            </span>
          ) : null}
          <div className="flex min-w-0 flex-col">
            <span className="font-semibold">{assignment.memberName ?? t("overview.unknownName")}</span>
            <span className="text-sm text-muted">
              {assignment.type ? <span>{t(TYPE_KEYS[assignment.type])}</span> : null}
              {assignment.type && assignment.endDate ? " · " : null}
              {assignment.endDate ? (
                <>
                  {t("overview.until")} <span>{formatDate(assignment.endDate)}</span>
                </>
              ) : null}
            </span>
          </div>
        </div>
      ) : (
        <p>{t("overview.noDocumenter")}</p>
      )}
    </Card>
  );
}
