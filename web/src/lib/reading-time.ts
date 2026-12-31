import type { Article, ArticleBlock } from "../data/article";

/** Ord per minut för en van läsare. En uppskattning, så den är avrundad uppåt till hela minuter. */
const WORDS_PER_MINUTE = 200;

function textOf(block: ArticleBlock): string {
  switch (block.type) {
    case "list":
      return block.items.join(" ");
    case "image":
      return block.caption;
    default:
      return block.text;
  }
}

/** Lästiden i hela minuter, minst en. */
export function readingMinutes({ lead, body }: Pick<Article, "lead" | "body">): number {
  const words = [lead, ...body.map(textOf)].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
