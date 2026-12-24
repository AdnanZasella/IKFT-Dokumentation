import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";

import { useLogout } from "../auth/useLogout";
import { useFailureText, useLanguage, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Brand } from "../ui/Brand";
import { IconGlyph } from "../ui/icons";
import { initials } from "../ui/initials";
import { LanguageSwitch } from "../ui/LanguageSwitch";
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
  const t = useT();
  const { language } = useLanguage();
  const failureText = useFailureText();
  // Menyn minns adressen den öppnades på och räknas som stängd så fort adressen ändras, oavsett om användaren valde en
  // sida i menyn, en länk på sidan eller webbläsarens bakåtknapp.
  const { pathname } = useLocation();
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;

  // RequireSession släpper bara in en inloggad, men efter en utloggning kan skalet hinna renderas en gång till.
  if (!session) {
    return null;
  }

  return (
    <>
      {/* Utanför rutnätet, så att länken inte blir en egen cell och flyttar om sidan när den får fokus. */}
      <a
        href="#innehall"
        className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-10 focus:rounded-sm focus:border focus:border-line focus:bg-surface focus:px-3 focus:py-2"
      >
        {t("shell.skipToContent")}
      </a>
      <div className="min-h-dvh md:grid md:grid-cols-[16.5rem_1fr]">
        {/* Mörkgrön sidomeny. På mobil en list överst, och utfälld täcker menyn hela skärmen. */}
        <div
          className={`on-dark bg-accent text-on-accent ${menuOpen ? "fixed inset-0 z-20 flex flex-col overflow-y-auto" : ""} md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:overflow-y-auto`}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-4 md:pt-6">
            <Brand />
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-on-accent/30 px-3 font-semibold text-white hover:bg-accent-strong md:hidden"
              aria-expanded={menuOpen}
              aria-controls="huvudmeny"
              onClick={() => setMenuOpenOn(menuOpen ? null : pathname)}
            >
              <IconGlyph name={menuOpen ? "close" : "menu"} />
              {t("shell.menu")}
            </button>
          </div>
          <div id="huvudmeny" className={`${menuOpen ? "flex" : "hidden"} flex-1 flex-col gap-6 px-4 pb-4 md:flex`}>
            <nav aria-label={t("shell.mainMenu")}>
              <ul className="flex flex-col gap-1">
                {navItemsFor(session.role).map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      // Översikt är aktiv bara på startsidan. Övriga sektioner är aktiva även på sina undersidor.
                      end={item.to === "/"}
                      onClick={() => setMenuOpenOn(null)}
                      className={({ isActive }) =>
                        `flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] ${
                          isActive ? "bg-gold font-semibold text-accent" : "hover:bg-accent-strong"
                        }`
                      }
                    >
                      <IconGlyph name={item.icon} />
                      {t(item.labelKey)}
                      {item.phase ? (
                        <>
                          {" "}
                          <span className="ms-auto rounded-full border border-current px-1.5 text-[11px] font-semibold">
                            {t("mockup.tag")}
                          </span>
                        </>
                      ) : null}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-auto flex flex-col gap-2">
              {logout.isError ? <Alert>{failureText(logout.error.failure)}</Alert> : null}
              <div className="flex items-center gap-3 rounded-xl bg-accent-strong p-3">
                {/* Utan namn på innehavaren finns inga initialer, och då visas ingen tom bricka. */}
                {initials(session.holderName) ? (
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-on-accent text-sm font-bold text-accent"
                  >
                    {initials(session.holderName)}
                  </span>
                ) : null}
                <p className="flex min-w-0 flex-1 flex-col text-sm">
                  {session.holderName ? <span className="font-semibold text-white">{session.holderName}</span> : null}
                  <span className="text-on-accent-muted">{roleLabel(session.role, language)}</span>
                </p>
                <button
                  type="button"
                  aria-label={t("common.logout")}
                  title={t("common.logout")}
                  className="flex size-11 shrink-0 items-center justify-center rounded-[10px] hover:bg-accent disabled:opacity-60"
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                >
                  {/* Pilen pekar ut ur rutan, och vänds på arabiska så att den pekar åt läsriktningens slut. */}
                  <span className="inline-flex rtl:-scale-x-100">
                    <IconGlyph name="logout" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <header className="flex justify-end px-4 pt-4 md:px-10 md:pt-6">
            <LanguageSwitch />
          </header>
          <main id="innehall" tabIndex={-1} className="px-4 pt-4 pb-6 md:px-10 md:pb-8">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}
