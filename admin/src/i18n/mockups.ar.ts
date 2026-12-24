import type { mockupsSv } from "./mockups.sv";

/**
 * Texterna till skisserna av senare faser på arabiska, med samma nycklar som `mockups.sv.ts`.
 *
 * UTKAST: skrivna utan granskning, som resten av `ar.ts`. En person med arabiska som modersmål ska läsa dem (docs/08).
 */
export const mockupsAr: Record<keyof typeof mockupsSv, string> = {
  "nav.sessions": "اللقاءات",

  "mockup.tag": "تصور",
  "mockup.title": "تصور أولي، المرحلة {phase}: هذه الصفحة لم تُبنَ بعد.",
  "mockup.text": "كل البيانات تجريبية. يمكنك النقر والتجربة، لكن لا يُحفظ شيء.",
  "mockup.notSaved": "هذا تصور أولي. لم يُحفظ شيء.",

  "sessions.intro": "لقاءات اليوم واللقاءات السابقة، وهل تُحتسب لدعم البلدية.",
  "sessions.register": "تسجيل الحضور",
  "sessions.registerFor": "تسجيل الحضور: {name}",
  "sessions.filters": "تصفية اللقاءات",
  "sessions.group": "النشاط",
  "sessions.status": "الحالة",
  "sessions.all": "الكل",
  "sessions.today": "اليوم، {date}",
  "sessions.earlier": "سابقاً",
  "sessions.empty": "لا توجد لقاءات مطابقة.",
  "sessions.participants": "المشاركون: {count}",
  "sessions.leader": "المشرف: {name}",
  "sessions.noLeader": "لا يوجد مشرف",
  "sessions.counts": "يُحتسب للدعم",
  "sessions.countsNot": "لا يُحتسب",
  "sessions.status.PLANNED": "غير مسجَّل",
  "sessions.status.COMPLETED": "تم",
  "sessions.status.CANCELLED": "أُلغي",

  "grant.TOO_SHORT": "أقل من {minutes} دقيقة",
  "grant.TOO_FEW": "أقل من {count} مشاركين بعمر {from}–{to} سنة",
  "grant.NO_LEADER": "لم يُحدَّد مشرف",
  "grant.CATEGORY": "هذه الفئة لا تُحتسب للدعم",
  "grant.STUDY_ASSOCIATION": "يُقام مع جمعية تعليمية",

  "attendance.intro": "ضع علامة على الحاضرين. يمكن التصحيح لاحقاً.",
  "attendance.back": "العودة إلى اللقاءات",
  "attendance.session": "اللقاء",
  "attendance.start": "البداية",
  "attendance.end": "النهاية",
  "attendance.leader": "المشرف",
  "attendance.participants": "المشاركون ({count})",
  "attendance.markAll": "تحديد الكل",
  "attendance.unmarkAll": "إلغاء تحديد الكل",
  "attendance.summary": "الملخص",
  "attendance.present": "الحاضرون: {count} من {total}",
  "attendance.meets": "يستوفي شروط الدعم",
  "attendance.meetsNot": "لا يُحتسب للدعم",
  "attendance.stillSaved": "يُسجَّل الحضور على أي حال، لكنه لا يدخل في حساب الدعم.",
  "attendance.rulesNote": "الشروط إعدادات وليست قواعد ثابتة، ويمكن للمسؤول تغييرها.",
  "attendance.save": "حفظ الحضور",
};
