import type { Language } from "../i18n";

/** Ämnena. Texterna finns i översättningsfilerna under `articles.category.*`. */
export type ArticleCategory = "fundraising" | "answers" | "education" | "faith";

/** Illustrationerna i `ArticleImage.astro`. Platshållare tills föreningen har egna bilder. */
export type ArticleMotif = "arches" | "book" | "diploma" | "dialogue" | "lanterns" | "mosque";

/**
 * Ett stycke i en artikel. Artikeln är uppdelad i block i stället för färdig HTML, så att sidan bara kan visa sådant som
 * finns här. I Fas 5 sanerar backenden artikeltexten (docs/02-hemsida.md, Säker publicering).
 */
export type ArticleBlock =
  | { type: "heading"; text: string }
  | { type: "text"; text: string }
  | { type: "quote"; text: string; source: string }
  | { type: "list"; items: readonly string[] }
  | { type: "image"; motif: ArticleMotif; caption: string };

/** En publicerad artikel. Den skrivs på ett språk och översätts inte (docs/02-hemsida.md, Flerspråkighet). */
export interface Article {
  /** Används i adressen: `/sv/artiklar/<id>/`. */
  id: string;
  language: Language;
  category: ArticleCategory;
  title: string;
  /** Ingressen, som också visas på korten. */
  lead: string;
  /** Skribentens namn som text. Skribenter har inga konton. */
  author: string;
  /** `YYYY-MM-DD` */
  date: string;
  /** Huvudbilden, på kortet och överst i artikeln. */
  motif: ArticleMotif;
  body: readonly ArticleBlock[];
}
