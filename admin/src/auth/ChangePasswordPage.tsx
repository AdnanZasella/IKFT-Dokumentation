import { useState } from "react";
import { useForm } from "react-hook-form";

import { type Failure, outcome } from "../api/errors";
import { ME_KEY, useApi, useServices } from "../app/services";
import { useFailureText, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { TextField } from "../ui/TextField";
import { AuthLayout } from "./AuthLayout";
import { useLogout } from "./useLogout";

interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Det tvingade lösenordsbytet: den enda sidan ett konto kommer åt tills lösenordet är bytt (efter ett
 * innehavarbyte), se `RequireSession`. Utloggning finns kvar, eftersom den som inte vet det gamla lösenordet
 * annars inte kan lämna sidan.
 *
 * Valideringen i backenden är sanningen. Klienten kontrollerar bara att fälten är ifyllda och att det nya
 * lösenordet skrevs lika två gånger. Längd och övriga regler visas ur backendens svar.
 */
export function ChangePasswordPage() {
  const api = useApi();
  const { queryClient } = useServices();
  const logout = useLogout();
  const t = useT();
  const failureText = useFailureText();
  const [failure, setFailure] = useState<Failure | null>(null);
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordForm>();

  async function onSubmit({ currentPassword, newPassword }: ChangePasswordForm) {
    setFailure(null);
    const result = await outcome(() =>
      api.POST("/api/v1/auth/change-password", { body: { currentPassword, newPassword } }),
    );
    if (!result.ok) {
      const { fields } = result.failure;
      let shownOnField = false;
      for (const name of ["currentPassword", "newPassword"] as const) {
        const fieldMessage = fields[name];
        if (fieldMessage) {
          setError(name, { type: "server", message: fieldMessage });
          shownOnField = true;
        }
      }
      if (!shownOnField) {
        setFailure(result.failure);
      }
      return;
    }
    // Kontot i cachen har inte längre flaggan, och då skickar RequireSession användaren vidare.
    queryClient.setQueryData(ME_KEY, result.data);
  }

  return (
    <AuthLayout title={t("changePassword.title")}>
      <p className="text-sm text-muted">{t("changePassword.intro")}</p>
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="flex flex-col gap-4">
        {failure ? <Alert>{failureText(failure)}</Alert> : null}
        <TextField
          label={t("changePassword.current")}
          type="password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register("currentPassword", { required: t("changePassword.currentRequired") })}
        />
        <TextField
          label={t("changePassword.new")}
          type="password"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register("newPassword", {
            required: t("changePassword.newRequired"),
            // Upprepningen kontrolleras om när det här fältet ändras, så att ett gammalt "inte lika" inte blir kvar.
            deps: ["confirmPassword"],
          })}
        />
        <TextField
          label={t("changePassword.repeat")}
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            required: t("changePassword.repeatRequired"),
            validate: (value) => value === getValues("newPassword") || t("changePassword.mismatch"),
          })}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("changePassword.submitting") : t("changePassword.submit")}
        </Button>
      </form>
      <div className="flex flex-col gap-2 border-t border-line pt-4">
        {logout.isError ? <Alert>{failureText(logout.error.failure)}</Alert> : null}
        <Button variant="secondary" onClick={() => logout.mutate()} disabled={logout.isPending}>
          {t("common.logout")}
        </Button>
      </div>
    </AuthLayout>
  );
}
