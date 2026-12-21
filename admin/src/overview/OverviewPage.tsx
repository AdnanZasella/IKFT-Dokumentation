import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { formatDate } from "../ui/formatDate";
import { Notice } from "../ui/Notice";
import { type CurrentAssignment, useCurrentAssignment } from "./useCurrentAssignment";

const TYPE_LABELS = { ORDINARY: "Ordinarie", TEMPORARY: "Tillfällig" } as const;

/**
 * Startsidan efter inloggningen: vem som är aktiv dokumenterare i dag, och för Admin en påminnelse när nästa års
 * dokumenterare inte är utsedd. Backenden avgör när påminnelsen ska visas (från 1 december, konfigurerbart) och skickar
 * den bara till Admin.
 */
export function OverviewPage() {
  const current = useCurrentAssignment();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Översikt</h1>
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
            <Notice>
              Nästa års dokumenterare är inte utsedd. Utse en ordinarie dokumenterare för nästa år.
            </Notice>
          ) : null}
          <ActiveDocumenter assignment={current.data} />
        </>
      )}
    </div>
  );
}

function ActiveDocumenter({ assignment }: { assignment: CurrentAssignment }) {
  return (
    <section aria-labelledby="aktiv-dokumenterare" className="flex flex-col gap-2">
      <h2 id="aktiv-dokumenterare" className="text-lg font-semibold">
        Aktiv dokumenterare
      </h2>
      {assignment.assigned ? (
        <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted">Namn</dt>
          <dd>{assignment.memberName ?? "Okänt namn"}</dd>
          {assignment.type ? (
            <>
              <dt className="text-muted">Uppdrag</dt>
              <dd>{TYPE_LABELS[assignment.type]}</dd>
            </>
          ) : null}
          {assignment.endDate ? (
            <>
              <dt className="text-muted">Till och med</dt>
              <dd>{formatDate(assignment.endDate)}</dd>
            </>
          ) : null}
        </dl>
      ) : (
        <p>Ingen dokumenterare är utsedd just nu.</p>
      )}
    </section>
  );
}
