import { useState } from "react";

import { roleLabel } from "../app/navigation";
import { ME_KEY, useServices } from "../app/services";
import { useSession } from "../app/session";
import { ChangePasswordForm } from "../auth/ChangePasswordForm";
import { useLogout } from "../auth/useLogout";
import { useFailureText, useLanguage, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { initials } from "../ui/initials";

/**
 * Konto (`/account`, Admin och Dokumenterare): vem som är inloggad, byte av det egna lösenordet och utloggning.
 * Engångskoder för andra konton finns inte här, eftersom inget API ger kontonas id (docs/08-frontend.md).
 */
export function AccountPage() {
  const { data: session } = useSession();
  const { queryClient } = useServices();
  const logout = useLogout();
  const t = useT();
  const { language } = useLanguage();
  const failureText = useFailureText();
  const [changed, setChanged] = useState(false);

  if (!session) {
    return null;
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-bold text-accent">{t("nav.account")}</h1>

      <Card aria-labelledby="inloggad-som">
        <h2 id="inloggad-som" className="text-sm font-semibold text-muted">
          {t("account.signedInAs")}
        </h2>
        <div className="flex items-center gap-4">
          {initials(session.holderName) ? (
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-white"
            >
              {initials(session.holderName)}
            </span>
          ) : null}
          <div className="flex flex-col gap-1">
            <p className="text-lg font-semibold">{session.holderName ?? t("account.noName")}</p>
            <p className="flex items-center gap-2 text-sm">
              <span className="text-muted">{t("account.role")}</span>
              <Badge tone="green">{roleLabel(session.role, language)}</Badge>
            </p>
          </div>
        </div>
        {session.role === "DOCUMENTER" ? <p className="text-sm text-muted">{t("account.documenterNote")}</p> : null}
      </Card>

      <Card aria-labelledby="byt-losenord">
        <div className="flex flex-col gap-1">
          <h2 id="byt-losenord" className="text-lg font-bold text-accent">
            {t("changePassword.title")}
          </h2>
          <p className="text-sm text-muted">{t("account.passwordText")}</p>
        </div>
        {changed ? (
          <p role="status" className="rounded-[10px] bg-[#e3efe7] px-4 py-3 text-sm font-semibold text-[#1d5b3f]">
            {t("account.passwordChanged")}
          </p>
        ) : null}
        <ChangePasswordForm
          onChanged={(account) => {
            queryClient.setQueryData(ME_KEY, account);
            setChanged(true);
          }}
        />
      </Card>

      <Card aria-labelledby="logga-ut">
        <div className="flex flex-col gap-1">
          <h2 id="logga-ut" className="text-lg font-bold text-accent">
            {t("common.logout")}
          </h2>
          <p className="text-sm text-muted">{t("account.logoutText")}</p>
        </div>
        {logout.isError ? <Alert>{failureText(logout.error.failure)}</Alert> : null}
        <Button variant="secondary" className="self-start" onClick={() => logout.mutate()} disabled={logout.isPending}>
          {t("common.logout")}
        </Button>
      </Card>
    </div>
  );
}
