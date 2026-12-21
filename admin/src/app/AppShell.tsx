import { useState } from "react";
import { NavLink, Outlet } from "react-router";

import { useLogout } from "../auth/useLogout";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { navItemsFor, roleLabel } from "./navigation";
import { useSession } from "./session";

/**
 * Ramen runt appen för den som är inloggad: vänsternavigering och innehållet till höger (docs/08-frontend.md, Layout).
 * På smala skärmar är navigeringen dold bakom knappen "Meny". Navigeringen visar bara det rollen får använda.
 *
 * Skalet äger sidans enda `<main>`, så sidorna inuti börjar med en rubrik och har ingen egen `<main>`.
 */
export function AppShell() {
  const { data: session } = useSession();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  // RequireSession släpper bara in en inloggad, men efter en utloggning kan skalet hinna renderas en gång till.
  if (!session) {
    return null;
  }

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[16rem_1fr]">
      <a
        href="#innehall"
        className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-10 focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2"
      >
        Hoppa till innehållet
      </a>
      <div className="border-b border-line bg-surface md:min-h-dvh md:border-e md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <p className="font-semibold">IKFT Admin</p>
          <Button
            variant="secondary"
            className="md:hidden"
            aria-expanded={menuOpen}
            aria-controls="huvudmeny"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Meny
          </Button>
        </div>
        <div id="huvudmeny" className={`${menuOpen ? "flex" : "hidden"} flex-col gap-6 px-4 pb-4 md:flex`}>
          <nav aria-label="Huvudmeny">
            <ul className="flex flex-col gap-1">
              {navItemsFor(session.role).map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-sm border-s-4 py-2 ps-3 pe-2 ${
                        isActive ? "border-accent bg-paper font-semibold" : "border-transparent hover:bg-paper"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-2 border-t border-line pt-4">
            <p className="text-sm">
              {session.holderName ? <span className="block font-medium">{session.holderName}</span> : null}
              <span className="text-muted">{roleLabel(session.role)}</span>
            </p>
            {logout.isError ? <Alert>{logout.error.message}</Alert> : null}
            <Button variant="secondary" onClick={() => logout.mutate()} disabled={logout.isPending}>
              Logga ut
            </Button>
          </div>
        </div>
      </div>
      <main id="innehall" tabIndex={-1} className="px-4 py-6 md:px-8 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
