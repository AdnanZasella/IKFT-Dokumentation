import { Outlet } from "react-router";

import type { Role } from "./navigation";
import { NoAccess } from "./NoAccess";
import { useSession } from "./session";

/**
 * Släpper bara in de angivna rollerna, övriga får `NoAccess`. Ligger alltid inom `RequireSession`, som redan har
 * hämtat kontot och skickat en utloggad till inloggningen. Det är bara en hjälp: backenden kontrollerar behörigheten.
 */
export function RequireRole({ roles }: { roles: readonly Role[] }) {
  const { data: session } = useSession();

  if (!session || !roles.includes(session.role)) {
    return <NoAccess />;
  }
  return <Outlet />;
}
