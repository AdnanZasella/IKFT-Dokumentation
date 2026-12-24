import { type ComponentProps, useState } from "react";

import { useT } from "../i18n/language";
import { Button } from "../ui/Button";

/**
 * En knapp som i det riktiga systemet skulle spara eller skapa något. I skissen säger den bara att inget sparades.
 * Raden med `role="status"` finns från början, så att skärmläsare läser upp texten när den kommer.
 */
export function MockupAction(props: Omit<ComponentProps<typeof Button>, "onClick">) {
  const t = useT();
  const [clicked, setClicked] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Button {...props} onClick={() => setClicked(true)} />
      <p role="status" className="text-sm text-muted">
        {clicked ? t("mockup.notSaved") : ""}
      </p>
    </div>
  );
}
