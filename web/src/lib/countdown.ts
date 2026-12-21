import type { Language } from "../i18n";

/**
 * Tiden kvar till nästa bön som text: "om 1 tim 12 min" eller "بعد ساعة و12 دقيقة" (designförslaget).
 *
 * Texten byggs här och inte i översättningsfilerna, eftersom arabiskan böjer ordet efter talet: 1 och 2 har egna
 * former (ساعة, ساعتين), 3–10 plural (ساعات) och 11 och uppåt singular (ساعة). Siffrorna är västerländska, som i
 * tabellerna. UTKAST: de arabiska formerna ska granskas tillsammans med ar.ts (docs/08).
 */
export function formatCountdown(totalMinutes: number, language: Language): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return language === "ar" ? arabic(hours, minutes) : swedish(hours, minutes);
}

function swedish(hours: number, minutes: number): string {
  const parts = [hours > 0 ? `${hours} tim` : "", minutes > 0 || hours === 0 ? `${minutes} min` : ""];
  return `om ${parts.filter(Boolean).join(" ")}`;
}

interface ArabicWord {
  one: string;
  two: string;
  plural: string;
}

const HOUR: ArabicWord = { one: "ساعة", two: "ساعتين", plural: "ساعات" };
const MINUTE: ArabicWord = { one: "دقيقة", two: "دقيقتين", plural: "دقائق" };

function arabicCount(count: number, word: ArabicWord): string {
  if (count === 1) {
    return word.one;
  }
  if (count === 2) {
    return word.two;
  }
  return count <= 10 ? `${count} ${word.plural}` : `${count} ${word.one}`;
}

function arabic(hours: number, minutes: number): string {
  const parts = [hours > 0 ? arabicCount(hours, HOUR) : "", minutes > 0 || hours === 0 ? arabicCount(minutes, MINUTE) : ""];
  // "و" (och) skrivs ihop med ordet efter.
  return `بعد ${parts.filter(Boolean).join(" و")}`;
}
