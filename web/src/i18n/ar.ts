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
  "nav.menu": "القائمة",
  "nav.prayerTimes": "مواقيت الصلاة",
  "nav.activities": "الأنشطة",
  "nav.articles": "المقالات",
  "nav.about": "من نحن",
  "nav.membership": "انضم كعضو",
  "nav.support": "ادعم المسجد",
  "nav.login": "تسجيل الدخول",

  "language.other": "Svenska",

  "prototype.notice": "نموذج أولي: كل ما في هذه الصفحة بيانات تجريبية، وليست بيانات الجمعية الحقيقية.",

  "footer.address": "[العنوان]",
  "footer.pages": "صفحات الموقع",
  "footer.contact": "اتصل بنا",

  "contact.address": "العنوان",
  "contact.email": "البريد الإلكتروني",
  "contact.emailValue": "[البريد الإلكتروني]",
  "contact.phone": "الهاتف",
  "contact.phoneValue": "[رقم الهاتف]",

  "articles.title": "المقالات",
  "articles.lead": "أخبار ونصوص من الجمعية.",
  "articles.latest": "أحدث المقالات",
  "articles.all": "جميع المقالات",
  "articles.byline": "بقلم {author}",
  "articles.otherLanguage": "بالسويدية",
  "articles.example": "مقال تجريبي غير حقيقي",
  "articles.readingTime": "مدة القراءة بالدقائق: {minutes}",
  "articles.more": "مقالات أخرى",
  "articles.category.fundraising": "جمع التبرعات",
  "articles.category.answers": "أسئلة وأجوبة",
  "articles.category.education": "التعليم",
  "articles.category.faith": "الإيمان والعلم",

  "about.title": "من نحن",
  "about.lead": "تدير الجمعية الثقافية الإسلامية في ترولهتان المسجد وتنظّم الدراسة والصلاة واللقاءات لجميع الأعمار.",
  "about.contactHeading": "اتصل بنا",
  "about.boardHeading": "مجلس الإدارة",
  "about.boardNote": "لا تُعرض الأسماء إلا بعد موافقة أعضاء مجلس الإدارة.",
  "about.chair": "الرئيس",
  "about.secretary": "السكرتير",
  "about.treasurer": "أمين الصندوق",
  "about.name": "[الاسم]",

  "home.title": "الصفحة الرئيسية",
  "home.eyebrow": "أهلاً بكم في مسجد ترولهتان",
  "home.heading": "مكان للصلاة والعلم والأخوّة",
  "home.lead": "تجمع الجمعية الأطفال والشباب والكبار للصلاة والدراسة واللقاء. الجميع مرحَّب بهم.",
  "home.weekHeading": "أنشطة الأسبوع",
  "home.fullSchedule": "الجدول كاملاً",
  "home.supportText": "يعتمد المسجد على التبرعات واشتراكات الأعضاء. كل مساهمة تُبقي المكان مفتوحاً للصلاة والتعليم.",
  "home.supportLink": "كيف تدعم المسجد",
  "home.memberText": "بصفتك عضواً تشارك في قرارات الجمعية العمومية وتدعم أنشطة الجمعية.",
  "home.memberLink": "كيف تصبح عضواً",

  "prayerToday.heading": "مواقيت الصلاة اليوم",
  "prayerToday.next": "الصلاة القادمة: {prayer}",
  "prayerToday.missing": "لا توجد أوقات تجريبية لهذا اليوم.",
  "prayerToday.noScript": "تظهر أوقات اليوم والصلاة القادمة باستخدام JavaScript. الشهر كاملاً موجود في الجدول.",
  "prayerToday.fullMonth": "الشهر كاملاً والطباعة",

  "audience.children": "أطفال 7–12 سنة",
  "audience.youth": "شباب 13–25 سنة",
  "audience.adults": "الكبار",
  "audience.women": "النساء",
  "audience.all": "الجميع",

  "support.swish": "سويش",
  "support.swishNumber": "[رقم سويش]",
  "support.bankgiro": "بنكجيرو",
  "support.bankgiroNumber": "[رقم بنكجيرو]",

  "prayer.fajr": "الفجر",
  "prayer.shuruq": "الشروق",
  "prayer.dhuhr": "الظهر",
  "prayer.asr": "العصر",
  "prayer.maghrib": "المغرب",
  "prayer.isha": "العشاء",

  "prayerTimes.title": "مواقيت الصلاة",
  "prayerTimes.place": "ترولهتان",
  "prayerTimes.caption": "مواقيت الصلاة في {month}",
  "prayerTimes.date": "التاريخ",
  "prayerTimes.day": "اليوم",
  "prayerTimes.today": "اليوم",
  "prayerTimes.next": "الصلاة القادمة",
  "prayerTimes.print": "طباعة",
  "prayerTimes.otherMonths": "أشهر أخرى",
  "prayerTimes.chooseMonth": "اختر الشهر",
  "prayerTimes.note":
    "أوقات تجريبية محسوبة لهذا النموذج. أيام الجمعة مميَّزة. تُستورد أوقات الجمعية من ملف ويمكن للمسؤول تصحيحها.",

  "activities.title": "الأنشطة",
  "activities.lead": "دراسة وصلاة ولقاءات كل أسبوع، للأطفال والشباب والكبار.",
  "activities.filter": "عرض الأنشطة لفئة",
  "activities.count": "المعروض {count} من {total} في جدول الأسبوع",
  "activities.emptyDay": "لا توجد أنشطة",
  "activities.contactHeading": "تواصل معنا",
  "activities.contactText": "هل تريد تأسيس مجموعة أو المساعدة في الإشراف؟ تواصل مع الجمعية.",
  "activities.contactLink": "بيانات الاتصال",

  "support.title": "ادعم المسجد",
  "support.lead": "يعتمد المسجد على التبرعات والرسوم. يمكنك دفع رسوم المسجد عبر الضريبة أو التبرع مباشرة.",
  "support.feeHeading": "رسوم المسجد عبر FIFS",
  "support.feeText":
    "إذا كان عمرك 18 سنة أو أكثر، يمكنك تخصيص 1% من دخلك الخاضع للضريبة للمسجد. تُخصم الرسوم عن طريق مصلحة الضرائب السويدية وتصل إلى المسجد من خلال FIFS.",
  "support.feeConsent": "تعطي موافقتك باستخدام BankID في موقع FIFS. هذا الموقع لا يعالج أياً من بياناتك.",
  "support.feeLink": "إلى موقع FIFS",
  "support.giftHeading": "تبرّع للمسجد",
  "support.giftText": "يمكنك أيضاً التبرع عبر سويش أو بنكجيرو.",
  "support.notMembership": "رسوم المسجد ليست هي نفسها العضوية في الجمعية.",

  "membership.title": "انضم كعضو",
  "membership.pendingHeading": "لم تُحدَّد طريقة الانضمام بعد",
  "membership.pendingText":
    "ستُحدَّد لاحقاً طريقة التقديم ورسوم العضوية وعضوية الأطفال والشباب. ستُنشر المعلومات هنا عند تحديدها.",
  "membership.supportText": "هل تريد دعم المسجد الآن؟ يمكنك ذلك دون أن تكون عضواً.",
};
