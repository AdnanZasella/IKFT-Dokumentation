import type { ComponentProps } from "react";

/** Ett vitt kort med tunn kant och utan skugga (design/README.md). Kortet är en `<section>` om inget annat anges. */
export function Card({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      {...props}
      className={`flex flex-col gap-4 rounded-2xl border border-card-line bg-surface p-6 ${className ?? ""}`}
    />
  );
}
