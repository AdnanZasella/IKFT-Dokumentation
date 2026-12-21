import { ME_KEY, useServices } from "../app/services";
import { useFailureText, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { AuthLayout } from "./AuthLayout";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { useLogout } from "./useLogout";

/**
 * Det tvingade lösenordsbytet: den enda sidan ett konto kommer åt tills lösenordet är bytt (efter ett
 * innehavarbyte), se `RequireSession`. Utloggning finns kvar, eftersom den som inte vet det gamla lösenordet
 * annars inte kan lämna sidan.
 */
export function ChangePasswordPage() {
  const { queryClient } = useServices();
  const logout = useLogout();
  const t = useT();
  const failureText = useFailureText();

  return (
    <AuthLayout title={t("changePassword.title")}>
      <p className="text-sm text-muted">{t("changePassword.intro")}</p>
      <ChangePasswordForm
        // Kontot i cachen har inte längre flaggan, och då skickar RequireSession användaren vidare.
        onChanged={(account) => queryClient.setQueryData(ME_KEY, account)}
      />
      <div className="flex flex-col gap-2 border-t border-line pt-4">
        {logout.isError ? <Alert>{failureText(logout.error.failure)}</Alert> : null}
        <Button variant="secondary" onClick={() => logout.mutate()} disabled={logout.isPending}>
          {t("common.logout")}
        </Button>
      </div>
    </AuthLayout>
  );
}
