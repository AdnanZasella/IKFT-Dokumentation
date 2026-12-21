import type { MessageKey } from "./sv";

/**
 * Hemsidans fasta texter på arabiska. Typen kräver exakt samma nycklar som `sv.ts`.
 *
 * UTKAST: texterna för meny, startsidans hjälte och sidfot kommer ur designförslaget. Övriga är skrivna utan
 * granskning. En person med arabiska som modersmål i föreningen ska läsa igenom dem innan sidan visas (docs/08).
 */
export const ar: Record<MessageKey, string> = {
  "site.short": "IKFT",
  "site.name": "الجمعية الثقافية الإسلامية في ترولهتان",
  "site.skipToContent": "انتقل إلى المحتوى",

  "nav.label": "القائمة الرئيسية",
  "nav.prayerTimes": "مواقيت الصلاة",
  "nav.activities": "الأنشطة",
  "nav.membership": "انضم كعضو",
  "nav.support": "ادعم المسجد",

  "language.other": "Svenska",

  "prototype.notice": "نموذج أولي: كل ما في هذه الصفحة بيانات تجريبية، وليست بيانات الجمعية الحقيقية.",

  "footer.address": "[العنوان]",
  "footer.login": "تسجيل الدخول",

  "home.title": "الصفحة الرئيسية",
  "home.eyebrow": "أهلاً بكم في مسجد ترولهتان",
  "home.heading": "مكان للصلاة والعلم والأخوّة",
  "home.lead": "تجمع الجمعية الأطفال والشباب والكبار للصلاة والدراسة واللقاء. الجميع مرحَّب بهم.",

  "prayerTimes.title": "مواقيت الصلاة",
  "activities.title": "الأنشطة",
  "support.title": "ادعم المسجد",
  "membership.title": "انضم كعضو",

  "page.comingSoon": "تُبنى هذه الصفحة في الخطوة التالية.",
};
