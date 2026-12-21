/**
 * Appens fasta texter på svenska. Filen avgör vilka nycklar som finns: `ar.ts` måste ha samma nycklar, annars går
 * typkontrollen inte igenom. `{namn}` i en text fylls i när texten visas, se `translate` i `language.ts`.
 */
export const sv = {
  "common.association": "Islamiska Kulturföreningen i Trollhättan",
  "common.loading": "Laddar…",
  "common.retry": "Försök igen",
  "common.logout": "Logga ut",

  "language.label": "Språk",

  "shell.skipToContent": "Hoppa till innehållet",
  "shell.menu": "Meny",
  "shell.mainMenu": "Huvudmeny",

  "nav.overview": "Översikt",
  "nav.documenters": "Dokumenterare",
  "nav.auditLog": "Ändringslogg",

  "role.ADMIN": "Admin",
  "role.DOCUMENTER": "Dokumenterare",

  "auth.about": "Om admin-appen",
  "auth.tagline": "Föreningens arbete, samlat på ett ställe.",
  "auth.description": "Medlemmar, sammankomster, möten och dokumentation för Admin och föreningens dokumenterare.",

  "login.title": "Inloggning",
  "login.username": "Användarnamn",
  "login.password": "Lösenord",
  "login.usernameRequired": "Fyll i användarnamn.",
  "login.passwordRequired": "Fyll i lösenord.",
  "login.submit": "Logga in",
  "login.submitting": "Loggar in…",

  "changePassword.title": "Byt lösenord",
  "changePassword.intro":
    "Lösenordet måste bytas innan du kan använda appen. Välj ett nytt lösenord som bara du känner till.",
  "changePassword.current": "Nuvarande lösenord",
  "changePassword.new": "Nytt lösenord",
  "changePassword.repeat": "Upprepa nytt lösenord",
  "changePassword.currentRequired": "Fyll i det nuvarande lösenordet.",
  "changePassword.newRequired": "Fyll i ett nytt lösenord.",
  "changePassword.repeatRequired": "Upprepa det nya lösenordet.",
  "changePassword.mismatch": "Lösenorden är inte lika.",
  "changePassword.submit": "Byt lösenord",
  "changePassword.submitting": "Byter lösenord…",

  "overview.welcome": "Välkommen tillbaka",
  "overview.welcomeName": "Välkommen tillbaka, {name}",
  "overview.intro": "Här ser du vem som dokumenterar och vad som väntar på dig.",
  "overview.loadFailed": "Det gick inte att hämta dokumenteraren. Försök igen om en stund.",
  "overview.reminderTitle": "Nästa års dokumenterare är inte utsedd.",
  "overview.reminderText": "Utse en ordinarie dokumenterare för nästa år.",
  "overview.appoint": "Utse nu",
  "overview.activeDocumenter": "Aktiv dokumenterare",
  "overview.unknownName": "Okänt namn",
  "overview.until": "till och med",
  "overview.noDocumenter": "Ingen dokumenterare är utsedd just nu.",

  "assignment.ORDINARY": "Ordinarie",
  "assignment.TEMPORARY": "Tillfällig",

  "noAccess.title": "Ingen behörighet",
  "noAccess.text": "Din roll har inte tillgång till den här sidan.",
  "noAccess.back": "Till Översikt",

  "placeholder.text": "Sidan är inte byggd än.",

  "session.failed": "Det gick inte att hämta inloggningen. Kontrollera anslutningen.",

  "error.network": "Det gick inte att nå servern. Kontrollera anslutningen och försök igen.",
  "error.server": "Något gick fel hos servern. Försök igen om en stund.",
  "error.fallback": "Åtgärden kunde inte genomföras.",
  "error.rateLimited": "För många misslyckade försök. Försök igen senare.",
  "error.rateLimitedWait": "För många misslyckade försök. Försök igen {wait}.",
  "error.unauthorized": "Uppgifterna kunde inte godkännas.",
} as const;

export type MessageKey = keyof typeof sv;
