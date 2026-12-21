import { Link } from "react-router";

import { useSession } from "../app/session";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { BUTTON_BASE, BUTTON_VARIANTS } from "../ui/buttonStyles";
import { Card } from "../ui/Card";
import { formatDate } from "../ui/formatDate";
import { initials } from "../ui/initials";
import { Notice } from "../ui/Notice";
import { type CurrentAssignment, useCurrentAssignment } from "./useCurrentAssignment";

const TYPE_LABELS = { ORDINARY: "Ordinarie", TEMPORARY: "Tillfällig" } as const;

/**
 * Startsidan efter inloggningen: en hälsning, vem som är aktiv dokumenterare i dag, och för Admin en påminnelse när
 * nästa års dokumenterare inte är utsedd. Backenden avgör när påminnelsen ska visas (från 1 december, konfigurerbart)
 * och skickar den bara till Admin.
 */
export function OverviewPage() {
  const current = useCurrentAssignment();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <h1 className="text-2xl font-bold text-accent">Översikt</h1>
      <Welcome />
      {current.isPending ? (
        <p role="status">Laddar…</p>
      ) : current.isError ? (
        <div className="flex flex-col items-start gap-3">
          <Alert>Det gick inte att hämta dokumenteraren. Försök igen om en stund.</Alert>
          <Button variant="secondary" onClick={() => void current.refetch()}>
            Försök igen
          </Button>
        </div>
      ) : (
        <>
          {current.data.reminder === true ? (
            <Notice
              action={
                <Link to="/documenters" className={`${BUTTON_BASE} ${BUTTON_VARIANTS.primary} text-sm`}>
                  Utse nu
                </Link>
              }
            >
              <strong className="block font-semibold">Nästa års dokumenterare är inte utsedd.</strong>
              Utse en ordinarie dokumenterare för nästa år.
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
  const firstName = session?.holderName?.trim().split(/\s+/)[0];

  return (
    <div className="flex flex-col gap-2 rounded-[18px] bg-accent px-6 py-7 text-white md:px-8">
      <p className="text-sm font-semibold text-gold-light">Islamiska Kulturföreningen i Trollhättan</p>
      <p className="text-2xl leading-tight font-bold md:text-3xl">
        {firstName ? `Välkommen tillbaka, ${firstName}` : "Välkommen tillbaka"}
      </p>
      <p className="max-w-2xl text-base leading-relaxed text-on-accent">
        Här ser du vem som dokumenterar och vad som väntar på dig.
      </p>
    </div>
  );
}

function ActiveDocumenter({ assignment }: { assignment: CurrentAssignment }) {
  return (
    <Card aria-labelledby="aktiv-dokumenterare" className="max-w-xl">
      <h2 id="aktiv-dokumenterare" className="text-lg font-bold text-accent">
        Aktiv dokumenterare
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
            <span className="font-semibold">{assignment.memberName ?? "Okänt namn"}</span>
            <span className="text-sm text-muted">
              {assignment.type ? <span>{TYPE_LABELS[assignment.type]}</span> : null}
              {assignment.type && assignment.endDate ? " · " : null}
              {assignment.endDate ? (
                <>
                  till och med <span>{formatDate(assignment.endDate)}</span>
                </>
              ) : null}
            </span>
          </div>
        </div>
      ) : (
        <p>Ingen dokumenterare är utsedd just nu.</p>
      )}
    </Card>
  );
}
