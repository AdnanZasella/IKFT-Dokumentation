import type { RouteObject } from "react-router";

import { ChangePasswordPage } from "../auth/ChangePasswordPage";
import { LoginPage } from "../auth/LoginPage";
import { OverviewPage } from "../overview/OverviewPage";
import { AppShell } from "./AppShell";
import { Placeholder } from "./Placeholder";
import { RedirectIfSignedIn } from "./RedirectIfSignedIn";
import { RequireRole } from "./RequireRole";
import { RequireSession } from "./RequireSession";

// Sidorna för bara Admin finns redan som platshållare, så att rollspärren gäller från början. De byggs och läggs till i
// navigeringen i #51 (Dokumenterare) och #52 (Ändringslogg).
export const routes: RouteObject[] = [
  {
    element: <RedirectIfSignedIn />,
    children: [{ path: "/login", element: <LoginPage /> }],
  },
  {
    element: <RequireSession passwordChange />,
    children: [{ path: "/change-password", element: <ChangePasswordPage /> }],
  },
  {
    element: <RequireSession />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: "/", element: <OverviewPage /> },
          {
            element: <RequireRole roles={["ADMIN"]} />,
            children: [
              { path: "/documenters", element: <Placeholder titleKey="nav.documenters" /> },
              { path: "/audit-log", element: <Placeholder titleKey="nav.auditLog" /> },
            ],
          },
        ],
      },
    ],
  },
];
