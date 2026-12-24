/** Exempeldata för skissen av Artiklar (Fas 5). Texterna och skribenterna är påhittade. */
import type { Language } from "../i18n/language";

export type ArticleStatus = "DRAFT" | "PUBLISHED" | "UNPUBLISHED";

export interface Article {
  id: string;
  /** En artikel skrivs på ett språk (docs/02), så titeln och texten översätts inte. */
  language: Language;
  title: string;
  /** Skribentens namn som text. Skribenter har inga konton. */
  author: string;
  /** `YYYY-MM-DD` */
  date: string;
  status: ArticleStatus;
  paragraphs: readonly string[];
}

export const ARTICLES: readonly Article[] = [
  {
    id: "laxhjalp",
    language: "sv",
    title: "Läxhjälpen söker ledare",
    author: "Leila Provkvist",
    date: "2026-12-18",
    status: "DRAFT",
    paragraphs: [
      "Läxhjälpen träffas varje tisdag i studierummet. Till våren behöver vi fler som kan hjälpa till.",
      "Du behöver inte vara lärare. Det räcker att du har tid en eftermiddag i veckan.",
    ],
  },
  {
    id: "kunskap",
    language: "ar",
    title: "أهمية طلب العلم",
    author: "Samir Testdahl",
    date: "2026-12-11",
    status: "PUBLISHED",
    paragraphs: ["هذا نص تجريبي لمقال عن أهمية التعلّم في كل مراحل العمر.", "يُستبدل النص عندما تُرسل الجمعية مقالاتها."],
  },
  {
    id: "hostlov",
    language: "sv",
    title: "Fotboll på höstlovet",
    author: "Cemal Provsson",
    date: "2026-10-20",
    status: "UNPUBLISHED",
    paragraphs: ["Under höstlovet spelar vi fotboll två dagar i idrottshallen. Alla unga är välkomna."],
  },
];
