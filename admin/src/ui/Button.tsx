import type { ComponentProps } from "react";

import { BUTTON_BASE, BUTTON_VARIANTS } from "./buttonStyles";

interface ButtonProps extends ComponentProps<"button"> {
  /**
   * `primary` för huvudhandlingen i ett formulär, `secondary` för övriga och `gold` för huvudhandlingen på en
   * mörkgrön yta.
   */
  variant?: keyof typeof BUTTON_VARIANTS;
}

export function Button({ variant = "primary", className, type = "button", ...button }: ButtonProps) {
  return (
    <button
      {...button}
      type={type}
      className={`${BUTTON_BASE} disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON_VARIANTS[variant]} ${className ?? ""}`}
    />
  );
}
