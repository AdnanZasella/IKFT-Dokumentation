import { useT } from "../i18n/language";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";

/** Visas medan kontot hämtas (`GET /auth/me`). Har en landmärkesregion, så att skärmläsare har något att utgå från. */
export function SessionPending() {
  const t = useT();
  return (
    <main className="mx-auto max-w-sm px-4 py-10">
      <p role="status">{t("common.loading")}</p>
    </main>
  );
}

/** Visas när kontot inte gick att hämta, till exempel vid nätverksfel. Då vet vi inte om användaren är inloggad. */
export function SessionFailed({ onRetry }: { onRetry: () => void }) {
  const t = useT();
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-3 px-4 py-10">
      <Alert>{t("session.failed")}</Alert>
      <Button variant="secondary" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </main>
  );
}
