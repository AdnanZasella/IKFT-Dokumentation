/**
 * Hemsidans fasta texter på svenska. Filen avgör vilka nycklar som finns: `ar.ts` måste ha samma nycklar, annars går
 * typkontrollen inte igenom. `{namn}` i en text fylls i när texten visas, se `t` i `index.ts`.
 */
export const sv = {
  "site.short": "IKFT",
  "site.name": "Islamiska Kulturföreningen i Trollhättan",
  "site.skipToContent": "Hoppa till innehållet",

  "nav.label": "Huvudmeny",
  "nav.menu": "Meny",
  "nav.prayerTimes": "Bönetider",
  "nav.activities": "Verksamhet",
  "nav.articles": "Artiklar",
  "nav.about": "Om oss",
  "nav.membership": "Bli medlem",
  "nav.support": "Stöd moskén",
  "nav.login": "Logga in",

  // Namnet på det andra språket, skrivet på det språket. Visas i språkväljaren.
  "language.other": "العربية",

  "prototype.notice": "Prototyp: allt på sidan är exempeldata, inte föreningens riktiga uppgifter.",

  "footer.address": "[ADRESS]",
  "footer.pages": "Hitta på sidan",
  "footer.contact": "Kontakt",

  "contact.address": "Adress",
  "contact.email": "E-post",
  "contact.emailValue": "[E-POST]",
  "contact.phone": "Telefon",
  "contact.phoneValue": "[TELEFON]",

  "articles.title": "Artiklar",
  "articles.lead": "Nyheter och texter från föreningen.",
  "articles.latest": "Senaste artiklarna",
  "articles.all": "Alla artiklar",
  "articles.byline": "Av {author}",
  // Märkning när artikeln är skriven på det andra språket.
  "articles.otherLanguage": "På arabiska",
  "articles.example": "Påhittad exempelartikel",
  "articles.readingTime": "{minutes} min läsning",
  "articles.more": "Fler artiklar",
  "articles.category.fundraising": "Insamling",
  "articles.category.answers": "Frågor och svar",
  "articles.category.education": "Utbildning",
  "articles.category.faith": "Tro och kunskap",

  "about.title": "Om oss",
  "about.lead": "Islamiska Kulturföreningen i Trollhättan driver moskén och ordnar studier, bön och möten för alla åldrar.",
  "about.contactHeading": "Kontakt",
  "about.boardHeading": "Styrelsen",
  "about.boardNote": "Namnen visas först när de som sitter i styrelsen har sagt ja till det.",
  "about.chair": "Ordförande",
  "about.secretary": "Sekreterare",
  "about.treasurer": "Kassör",
  "about.name": "[NAMN]",

  "home.title": "Startsida",
  "home.eyebrow": "Välkommen till moskén i Trollhättan",
  "home.heading": "En plats för bön, kunskap och gemenskap",
  "home.lead": "Föreningen samlar barn, unga och vuxna till bön, studier och möten. Alla är välkomna.",
  "home.weekHeading": "Veckans verksamhet",
  "home.fullSchedule": "Hela schemat",
  "home.supportText":
    "Moskén drivs av gåvor och medlemsavgifter. Varje bidrag håller lokalen öppen för bön och undervisning.",
  "home.supportLink": "Så stöder du moskén",
  "home.memberText": "Som medlem är du med och bestämmer på årsmötet och stöttar föreningens verksamhet.",
  "home.memberLink": "Så blir du medlem",

  "prayerToday.heading": "Bönetider i dag",
  "prayerToday.next": "Nästa bön: {prayer}",
  "prayerToday.missing": "Det finns inga exempeltider för i dag.",
  "prayerToday.noScript": "Dagens tider och nästa bön visas med JavaScript. Hela månaden finns i tabellen.",
  "prayerToday.fullMonth": "Hela månaden och utskrift",

  "audience.children": "Barn 7–12",
  "audience.youth": "Unga 13–25",
  "audience.adults": "Vuxna",
  "audience.women": "Kvinnor",
  "audience.all": "Alla",

  "support.swish": "Swish",
  "support.swishNumber": "[SWISH-NUMMER]",
  "support.bankgiro": "Bankgiro",
  "support.bankgiroNumber": "[BANKGIRO]",

  "prayer.fajr": "Fajr",
  "prayer.shuruq": "Soluppgång",
  "prayer.dhuhr": "Dhuhr",
  "prayer.asr": "Asr",
  "prayer.maghrib": "Maghrib",
  "prayer.isha": "Isha",

  "prayerTimes.title": "Bönetider",
  "prayerTimes.place": "Trollhättan",
  "prayerTimes.caption": "Bönetider i {month}",
  "prayerTimes.date": "Datum",
  "prayerTimes.day": "Dag",
  "prayerTimes.today": "i dag",
  "prayerTimes.next": "nästa bön",
  "prayerTimes.print": "Skriv ut",
  "prayerTimes.otherMonths": "Andra månader",
  "prayerTimes.chooseMonth": "Välj månad",
  "prayerTimes.note":
    "Exempeltider, framräknade för prototypen. Fredagar är markerade. Föreningens egna tider importeras från en fil och kan rättas av Admin.",

  "activities.title": "Verksamhet",
  "activities.lead": "Studier, bön och gemenskap varje vecka, för barn, unga och vuxna.",
  "activities.filter": "Visa verksamhet för",
  "activities.count": "Visar {count} av {total} i veckoschemat",
  "activities.emptyDay": "Ingen verksamhet",
  "activities.contactHeading": "Kontakta oss",
  "activities.contactText": "Vill du starta en grupp eller hjälpa till som ledare? Hör av dig till föreningen.",
  "activities.contactLink": "Kontaktuppgifter",

  "support.title": "Stöd moskén",
  "support.lead": "Moskén drivs av gåvor och avgifter. Du kan ge en moskéavgift via skatten eller en gåva direkt.",
  "support.feeHeading": "Moskéavgift via FIFS",
  "support.feeText":
    "Du som är minst 18 år kan låta 1 % av din beskattningsbara inkomst gå till moskén. Avgiften dras via Skatteverket och förs vidare till moskén genom FIFS.",
  "support.feeConsent":
    "Du ger ditt samtycke med BankID på FIFS webbplats. Den här hemsidan hanterar inga av dina uppgifter.",
  "support.feeLink": "Till FIFS webbplats",
  "support.giftHeading": "Ge en gåva",
  "support.giftText": "Du kan också ge en gåva med Swish eller Bankgiro.",
  "support.notMembership": "Moskéavgiften är inte samma sak som att vara medlem i föreningen.",

  "membership.title": "Bli medlem",
  "membership.pendingHeading": "Hur du blir medlem är inte bestämt än",
  "membership.pendingText":
    "Hur ansökan, medlemsavgiften och medlemskap för barn och unga ska gå till bestäms senare. Informationen kommer här när det är klart.",
  "membership.supportText": "Vill du stödja moskén redan nu? Det kan du göra utan att vara medlem.",
} as const;

export type MessageKey = keyof typeof sv;
