/** Exempeldata för skissen av Möten (Fas 3). Allt är påhittat: personerna, besluten och filerna. */
import type { Language } from "../i18n/language";

type Translated = Record<Language, string>;

export const MEETING_TYPES = ["BOARD", "ANNUAL", "MEMBERS"] as const;
export type MeetingType = (typeof MEETING_TYPES)[number];

export interface Meeting {
  id: string;
  type: MeetingType;
  /** `YYYY-MM-DD` */
  date: string;
  place: Translated;
  chair: string;
  secretary: string;
  /** Protokolljusterare. */
  adjuster: string;
  /** Protokollet är justerat, alltså godkänt av justeraren. */
  adjusted: boolean;
  attendees: readonly string[];
  notes: Translated;
  decisions: readonly Translated[];
  /** Bilagornas filnamn. De är interna och visas aldrig på hemsidan (docs/04). */
  attachments: readonly string[];
}

const PLACE: Translated = { sv: "Studierummet", ar: "غرفة الدراسة" };

/** Mötena, det senaste först. */
export const MEETINGS: readonly Meeting[] = [
  {
    id: "styrelsemote-2026-12-09",
    type: "BOARD",
    date: "2026-12-09",
    place: PLACE,
    chair: "Berit Exempelsson",
    secretary: "Cemal Provsson",
    adjuster: "Dina Testdotter",
    adjusted: false,
    attendees: ["Berit Exempelsson", "Cemal Provsson", "Dina Testdotter", "Hassan Provsson"],
    notes: {
      sv: "Styrelsen gick igenom höstens verksamhet och planerade våren.",
      ar: "راجع مجلس الإدارة أنشطة الخريف وخطّط للربيع.",
    },
    decisions: [
      { sv: "Läxhjälpen fortsätter under våren.", ar: "تستمر المساعدة في الواجبات المدرسية خلال الربيع." },
      { sv: "En dokumenterare för nästa år utses före årsskiftet.", ar: "يُعيَّن موثّق للعام القادم قبل نهاية السنة." },
      { sv: "Årsmötet hålls i mars.", ar: "تُعقد الجمعية العمومية في مارس." },
    ],
    attachments: ["dagordning-exempel.pdf"],
  },
  {
    id: "styrelsemote-2026-10-14",
    type: "BOARD",
    date: "2026-10-14",
    place: PLACE,
    chair: "Berit Exempelsson",
    secretary: "Cemal Provsson",
    adjuster: "Hassan Provsson",
    adjusted: true,
    attendees: ["Berit Exempelsson", "Cemal Provsson", "Hassan Provsson"],
    notes: { sv: "Styrelsen planerade höstlovet.", ar: "خطّط مجلس الإدارة لعطلة الخريف." },
    decisions: [{ sv: "Fotboll ordnas två dagar under höstlovet.", ar: "تُنظَّم كرة القدم يومين خلال عطلة الخريف." }],
    attachments: [],
  },
  {
    id: "arsmote-2026-03-15",
    type: "ANNUAL",
    date: "2026-03-15",
    place: { sv: "Stora salen", ar: "القاعة الكبيرة" },
    chair: "Karin Provkvist",
    secretary: "Cemal Provsson",
    adjuster: "Dina Testdotter",
    adjusted: true,
    attendees: ["Berit Exempelsson", "Cemal Provsson", "Dina Testdotter", "Hassan Provsson", "Karin Provkvist"],
    notes: {
      sv: "Årsmötet gick igenom verksamhetsberättelsen, den ekonomiska redovisningen och revisionsberättelsen.",
      ar: "راجعت الجمعية العمومية تقرير الأنشطة والتقرير المالي وتقرير المراجعة.",
    },
    decisions: [
      { sv: "Verksamhetsberättelsen för 2025 godkändes.", ar: "تمت الموافقة على تقرير أنشطة عام 2025." },
      { sv: "Berit Exempelsson valdes till ordförande.", ar: "انتُخبت Berit Exempelsson لرئاسة الجمعية." },
    ],
    attachments: ["ekonomisk-redovisning-exempel.pdf", "revisionsberattelse-exempel.pdf"],
  },
];
