import { useState } from "react";
import { useForm } from "react-hook-form";

import { type Failure, outcome } from "../api/errors";
import type { AccountInfo } from "../api/types";
import { useApi } from "../app/services";
import { useFailureText, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { TextField } from "../ui/TextField";

interface ChangePasswordFields {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Formuläret för att byta det egna lösenordet (`POST /auth/change-password`), på sidan för det tvingade bytet och på
 * Konto. `onChanged` får kontot ur svaret. Backenden loggar ut kontots andra sessioner men behåller den här.
 *
 * Valideringen i backenden är sanningen. Klienten kontrollerar bara att fälten är ifyllda och att det nya lösenordet
 * skrevs lika två gånger. Längd och övriga regler visas ur backendens svar.
 */
export function ChangePasswordForm({ onChanged }: { onChanged: (account: AccountInfo | undefined) => void }) {
  const api = useApi();
  const t = useT();
  const failureText = useFailureText();
  const [failure, setFailure] = useState<Failure | null>(null);
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFields>();

  async function onSubmit({ currentPassword, newPassword }: ChangePasswordFields) {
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
    // Lösenorden ska inte ligga kvar i fälten efter bytet.
    reset();
    onChanged(result.data);
  }

  return (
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
  );
}
