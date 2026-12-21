import { Link } from "react-router";

/**
 * Visas när rollen inte får använda sidan, till exempel när en Dokumenterare går till en adress som bara är för Admin.
 * Backenden stoppar anropen oavsett, men användaren ska få en begriplig sida i stället för fel.
 */
export function NoAccess() {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-2xl font-semibold">Ingen behörighet</h1>
      <p>Din roll har inte tillgång till den här sidan.</p>
      <Link to="/" className="text-accent underline underline-offset-2 hover:text-accent-strong">
        Till Översikt
      </Link>
    </div>
  );
}
