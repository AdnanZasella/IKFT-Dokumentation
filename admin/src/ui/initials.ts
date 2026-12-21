/**
 * Initialerna i ett namn, för den runda namnbrickan: första bokstaven i första och sista ordet. Ett ord ger en bokstav,
 * och ett tomt namn ger en tom sträng.
 */
export function initials(name: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const firstLetter = (word: string | undefined) => (word ? (Array.from(word)[0] ?? "") : "");
  const first = firstLetter(words[0]);
  const last = words.length > 1 ? firstLetter(words[words.length - 1]) : "";
  return (first + last).toLocaleUpperCase("sv");
}
