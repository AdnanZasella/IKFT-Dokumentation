import type { RouteObject } from "react-router";

import { AccountPage } from "../account/AccountPage";
import { ChangePasswordPage } from "../auth/ChangePasswordPage";
import { LoginPage } from "../auth/LoginPage";
import { DocumentersPage } from "../documenters/DocumentersPage";
import { MemberDetailPage } from "../members/MemberDetailPage";
import { MemberFormPage } from "../members/MemberFormPage";
import { MembersPage } from "../members/MembersPage";
import { AttendancePage } from "../mockups/AttendancePage";
import { GroupsPage } from "../mockups/GroupsPage";
import { MeetingPage } from "../mockups/MeetingPage";
import { MeetingsPage } from "../mockups/MeetingsPage";
import { ReportsPage } from "../mockups/ReportsPage";
import { SessionsPage } from "../mockups/SessionsPage";
import { WebsiteArticlesPage } from "../mockups/WebsiteArticlesPage";
import { WebsitePrayerTimesPage } from "../mockups/WebsitePrayerTimesPage";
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
          { path: "/members", element: <MembersPage /> },
          { path: "/account", element: <AccountPage /> },
          // Skisser av senare faser (src/mockups/): exempeldata, inga anrop. Ersätts en i taget av riktiga sidor.
          { path: "/sessions", element: <SessionsPage /> },
          { path: "/sessions/attendance", element: <AttendancePage /> },
          { path: "/meetings", element: <MeetingsPage /> },
          { path: "/meetings/:id", element: <MeetingPage /> },
          {
            element: <RequireRole roles={["ADMIN"]} />,
            children: [
              { path: "/members/new", element: <MemberFormPage /> },
              { path: "/members/:id", element: <MemberDetailPage /> },
              { path: "/members/:id/edit", element: <MemberFormPage /> },
              { path: "/documenters", element: <DocumentersPage /> },
              { path: "/audit-log", element: <Placeholder titleKey="nav.auditLog" /> },
              // Skisser som bara Admin ser.
              { path: "/groups", element: <GroupsPage /> },
              { path: "/website", element: <WebsitePrayerTimesPage /> },
              { path: "/website/articles", element: <WebsiteArticlesPage /> },
              { path: "/reports", element: <ReportsPage /> },
            ],
          },
        ],
      },
    ],
  },
];
