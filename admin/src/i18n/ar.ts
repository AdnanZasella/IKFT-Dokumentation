import type { MessageKey } from "./sv";

/**
 * Appens fasta texter på arabiska. Typen kräver exakt samma nycklar som `sv.ts`.
 *
 * UTKAST: texterna är skrivna utan granskning, utom de som kommer ur designförslaget (meny, Översikt och roller). En
 * person med arabiska som modersmål i föreningen ska läsa igenom dem innan appen används på arabiska (docs/08).
 */
export const ar: Record<MessageKey, string> = {
  "common.association": "الجمعية الثقافية الإسلامية في ترولهتان",
  "common.loading": "جارٍ التحميل…",
  "common.retry": "حاول مرة أخرى",
  "common.logout": "تسجيل الخروج",

  "language.label": "اللغة",

  "shell.skipToContent": "انتقل إلى المحتوى",
  "shell.menu": "القائمة",
  "shell.mainMenu": "القائمة الرئيسية",

  "nav.overview": "نظرة عامة",
  "nav.documenters": "الموثّقون",
  "nav.auditLog": "سجل التغييرات",

  "role.ADMIN": "المسؤول",
  "role.DOCUMENTER": "موثّق",

  "auth.about": "عن تطبيق الإدارة",
  "auth.tagline": "عمل الجمعية في مكان واحد.",
  "auth.description": "الأعضاء واللقاءات والاجتماعات والتوثيق، للمسؤول وموثّقي الجمعية.",

  "login.title": "تسجيل الدخول",
  "login.username": "اسم المستخدم",
  "login.password": "كلمة المرور",
  "login.usernameRequired": "أدخل اسم المستخدم.",
  "login.passwordRequired": "أدخل كلمة المرور.",
  "login.submit": "دخول",
  "login.submitting": "جارٍ تسجيل الدخول…",

  "changePassword.title": "تغيير كلمة المرور",
  "changePassword.intro":
    "يجب تغيير كلمة المرور قبل أن تتمكن من استخدام التطبيق. اختر كلمة مرور جديدة لا يعرفها أحد غيرك.",
  "changePassword.current": "كلمة المرور الحالية",
  "changePassword.new": "كلمة المرور الجديدة",
  "changePassword.repeat": "أعد كتابة كلمة المرور الجديدة",
  "changePassword.currentRequired": "أدخل كلمة المرور الحالية.",
  "changePassword.newRequired": "أدخل كلمة مرور جديدة.",
  "changePassword.repeatRequired": "أعد كتابة كلمة المرور الجديدة.",
  "changePassword.mismatch": "كلمتا المرور غير متطابقتين.",
  "changePassword.submit": "تغيير كلمة المرور",
  "changePassword.submitting": "جارٍ تغيير كلمة المرور…",

  "overview.welcome": "أهلاً بعودتك",
  "overview.welcomeName": "أهلاً بعودتك يا {name}",
  "overview.intro": "هنا ترى من يوثّق وما ينتظرك.",
  "overview.loadFailed": "تعذّر جلب الموثّق. حاول مرة أخرى بعد قليل.",
  "overview.reminderTitle": "لم يُعيَّن موثّق العام القادم بعد.",
  "overview.reminderText": "عيّن موثّقاً أساسياً للعام القادم.",
  "overview.appoint": "عيّن الآن",
  "overview.activeDocumenter": "الموثّق الحالي",
  "overview.unknownName": "اسم غير معروف",
  "overview.until": "حتى",
  "overview.noDocumenter": "لم يُعيَّن أي موثّق حالياً.",

  "assignment.ORDINARY": "أساسي",
  "assignment.TEMPORARY": "مؤقت",

  "noAccess.title": "لا توجد صلاحية",
  "noAccess.text": "دورك لا يتيح الوصول إلى هذه الصفحة.",
  "noAccess.back": "إلى النظرة العامة",

  "placeholder.text": "هذه الصفحة لم تُبنَ بعد.",

  "session.failed": "تعذّر جلب بيانات الدخول. تحقّق من الاتصال.",

  "error.network": "تعذّر الوصول إلى الخادم. تحقّق من الاتصال وحاول مرة أخرى.",
  "error.server": "حدث خطأ في الخادم. حاول مرة أخرى بعد قليل.",
  "error.fallback": "تعذّر تنفيذ الإجراء.",
  "error.rateLimited": "محاولات فاشلة كثيرة. حاول مرة أخرى لاحقاً.",
  "error.rateLimitedWait": "محاولات فاشلة كثيرة. حاول مرة أخرى {wait}.",
  "error.unauthorized": "تعذّر قبول البيانات المدخلة.",
};
