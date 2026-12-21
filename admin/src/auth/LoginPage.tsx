import { useState } from "react";
import { useForm } from "react-hook-form";

import { type Failure, outcome } from "../api/errors";
import { setSession, useApi, useServices } from "../app/services";
import { useFailureText, useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { TextField } from "../ui/TextField";
import { AuthLayout } from "./AuthLayout";

interface LoginForm {
  username: string;
  password: string;
}

/**
 * Inloggning med användarnamn och lösenord. Sidan nås bara av den som inte är inloggad, se `RedirectIfSignedIn`.
 * Efter en lyckad inloggning läggs kontot i cachen, och då skickar `RedirectIfSignedIn` vidare. Kontot cachas
 * för alltid (`staleTime: Infinity`), så en ny hämtning vore inte bara onödig: tills den var klar skulle
 * cachen fortfarande säga "utloggad".
 */
export function LoginPage() {
  const api = useApi();
  const { queryClient } = useServices();
  const t = useT();
  const failureText = useFailureText();
  const [failure, setFailure] = useState<Failure | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>();

  async function onSubmit(values: LoginForm) {
    setFailure(null);
    const result = await outcome(() => api.POST("/api/v1/auth/login", { body: values }));
    if (!result.ok) {
      setFailure(result.failure);
      return;
    }
    // Cachad data från ett tidigare konto i samma webbläsare tas bort, så att den nya användaren inte ser den.
    setSession(queryClient, result.data ?? null);
  }

  return (
    <AuthLayout title={t("login.title")}>
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="flex flex-col gap-4">
        {failure ? <Alert>{failureText(failure)}</Alert> : null}
        <TextField
          label={t("login.username")}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={errors.username?.message}
          {...register("username", { required: t("login.usernameRequired") })}
        />
        <TextField
          label={t("login.password")}
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password", { required: t("login.passwordRequired") })}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("login.submitting") : t("login.submit")}
        </Button>
      </form>
    </AuthLayout>
  );
}
