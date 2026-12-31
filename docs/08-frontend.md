# Frontend: admin-appen och hemsidan

Del av [projektspecifikationen](00-oversikt.md). Arkitekturen finns i
[Övergripande arkitektur](04-domanmodell-och-api.md#övergripande-arkitektur) och testerna i
[Teststrategi](07-teststrategi.md). Den här filen beskriver hur de två frontendarna byggs och hur de ska se ut.

Frontenden byggs i två spår. **Admin-appen** byggs först, eftersom backenden för Fas 1 redan finns och går att
testa mot. **Hemsidan** börjar som en designprototyp med exempeldata, så att föreningen kan tycka till om
utseendet innan det publika API:et (Fas 4) finns.

## Mappar

| Mapp | Innehåll |
|---|---|
| `admin/` | Admin-appen (React, Vite). |
| `web/` | Publik hemsida (Astro). |
| `e2e/` | Playwright-tester mot admin-appen och hemsidan ([Teststrategi](07-teststrategi.md#nivå-4-e2e-med-playwright)). |

## Gemensamt

- **TypeScript** överallt, med strikt typkontroll.
- **Kontraktet mot backenden** genereras ur OpenAPI (springdoc och `openapi-typescript`). Den genererade filen
  checkas in, och CI misslyckas om den inte är aktuell ([Kontrakt](07-teststrategi.md#kontrakt-mellan-backend-och-frontend)).
- **Logiska CSS-egenskaper** (start/end, inte left/right), så att samma design fungerar höger-till-vänster.
- **Tillgänglighet:** semantisk HTML, synlig fokusmarkering, kontrast enligt WCAG AA, och ett axe-test per huvudsida.
- **Inga tredjepartsskript** och inga externa typsnittstjänster. Typsnitt ligger som egna filer i appen.

## Admin-appen

### Teknik

| Del | Val |
|---|---|
| Ramverk | React och Vite. |
| Routing | React Router. |
| Datahämtning | TanStack Query med en typad klient (`openapi-fetch`). Cookies skickas med (`credentials: 'include'`). |
| Formulär | React Hook Form. Valideringen i backenden är sanningen, klientens validering är bara hjälp. |
| Stil | Tailwind CSS med egna designvariabler. Tillgängliga byggstenar (dialog, meny) från Radix. |
| Test | Vitest, Testing Library och MSW ([Nivå 3](07-teststrategi.md#nivå-3-frontend-komponenter)). |

### Inloggning, CSRF och sessioner

- Appen börjar varje sidladdning med `GET /auth/me`. Det sätter CSRF-cookien och visar om användaren är inloggad.
- Alla muterande anrop skickar `X-XSRF-TOKEN` ur cookien `__Host-XSRF-TOKEN`. Klienten läser den vid varje anrop.
- Ett 401 försöker först `POST /auth/refresh` en gång. Lyckas det inte skickas användaren till inloggningen.
- Ett 403 med `mustChangePassword: true` skickar användaren till sidan för lösenordsbyte. Där finns bara
  lösenordsbyte och utloggning, tills flaggan är nollställd.
- Navigeringen döljer det som rollen inte får använda, men det är bara en hjälp: behörigheten kontrolleras alltid i
  backenden.
- **Inloggningssidan** (`/login`) hämtar kontot först, eftersom det anropet ger CSRF-cookien som inloggningen kräver.
  Den som redan är inloggad skickas till startsidan. Efter en lyckad inloggning läggs kontot ur svaret i cachen
  (`ME_KEY`) och användaren skickas vidare. Kontot hämtas inte på nytt: cachen har `staleTime: Infinity` och skulle
  annars säga "utloggad" tills hämtningen var klar.
- **Fel** visas i klartext: backendens `detail` för fel i begäran (till exempel "Fel användarnamn eller lösenord."),
  en egen text för serverfel och nätverksfel, och vid 429 hur länge spärren varar (ur `Retry-After`). Fel som backenden
  pekar ut per fält (`errors`) visas vid fältet. Knappen är avstängd medan formuläret skickas.
- **Det tvingade lösenordsbytet** (`/change-password`) har tre fält (nuvarande, nytt, upprepa nytt) och utloggning.
  Klienten kontrollerar bara att fälten är ifyllda och att det nya lösenordet skrevs lika två gånger. Längd och övriga
  regler kommer ur backendens svar, så de kan ändras i konfigurationen utan att klienten följer med.

### Utseende

Admin-appen är ett verktyg: lugn och läsbar.

> **Grenen `prototyp/design`** prövar designförslaget i [design/README.md](../design/README.md) och avviker från main
> här: mörkgrön sidomeny med guld på aktivt val, pappersbakgrund, vita kort med större rundning och egna typsnitt.
> Om föreningen inte vill ha förslaget gäller main.

- **Designvariabler** ligger i `admin/src/styles.css` (Tailwinds `@theme`): papper `#f6f4ee`, mörkgrön `#0f3b2e`
  (sidomeny, knappar, rubriker), guld `#c9a24a` (aktivt menyval, bara som bakgrund med mörkgrön text), påminnelse i
  gult och en röd för fel. Alla färgpar för text ger minst 4,5:1 i kontrast och kanter på fält minst 3:1 (WCAG AA).
  Axe-testet i `e2e/` fångar om en ändring bryter det.
- **Typsnitt:** Inter och IBM Plex Sans Arabic som egna filer i appen (paketen `@fontsource-variable/inter` och
  `@fontsource/ibm-plex-sans-arabic`, vikterna 400–700). Vite bygger in dem, så ingen typsnittstjänst anropas.
- **Former:** kort och formulär är vita med tunn kant och rundning 10–18 px, utan skuggor och gradienter.
  Knappar och menyval är minst 44 px höga. Inloggningen har en grön yta med ett stilla stjärnmönster i guld.
- **Fokus:** synlig fokusmarkering på allt som går att tangentbordsstyra. Mörkgrön på ljusa ytor och guld på
  mörkgröna (klassen `on-dark`), eftersom guld på papper ger för låg kontrast (drygt 2:1).
- **Logiska egenskaper** (`ps-`, `pe-`, `text-start`), så att samma utseende fungerar höger-till-vänster.
- **Byggstenar** i `admin/src/ui/`: `TextField` (etikett och fel kopplade till fältet), `Button` (klasserna i
  `buttonStyles.ts`, så att en länk kan se ut som en knapp), `Alert` (fel, läses upp direkt), `Notice` (information
  som en påminnelse, utan `role="alert"`, med en valfri handling), `Card`, `Brand` (föreningens märke) och ikoner i
  `icons.tsx` (linjer i textens färg, dolda för skärmläsare). Mobilmenyn i skalet (#49) är en
  enkel utfällbar knapp (`aria-expanded`) och behöver inte Radix. Radix läggs till när första dialogen behövs.

### Medlemmar (grenen `prototyp/design`)

- **Listan** (`/members`, Admin och Dokumenterare) visar det som `GET /members` ger: namn, åldersgrupp och för Admin
  hemkommun och status. Sökning och filter (åldersgrupp, status) görs i sidan. Roller och moskéavgift finns bara per
  medlem i API:et och visas därför på medlemmens sida, inte som kolumner som i designförslaget.
- **Åldersgrupperna** heter Yngre, Ungdom och Äldre. Gränserna är konfigurerbara i backenden och skrivs inte ut i appen.
- **Medlemmens sida** (`/members/:id`, bara Admin) har uppgifter, föreningsroller (lägg till), moskéavgift via FIFS
  (markera ett år som betalt), inaktivera i två steg, aktivera igen (`PUT` med status `ACTIVE`) och ändringsloggen.
- **Ändringsloggen** visas per medlem, eftersom `GET /audit-log` kräver `entity` och `id`. Någon samlad sida för alla
  ändringar finns inte förrän backenden har en sådan endpoint (görs på main).
- **Formuläret** (`/members/new` och `/members/:id/edit`) tar bara födelsedatum, aldrig personnummer. Fel per fält
  från backenden visas vid fältet.

### Dokumenterare (grenen `prototyp/design`)

- **Sidan** (`/documenters`, bara Admin) visar dagens dokumenterare, påminnelsen om nästa år, och formulär för att utse
  ordinarie (medlem och startdatum) och tillfällig dokumenterare (medlem och slutdatum). Ett pågående tillfälligt
  uppdrag avslutas i två steg. Bara aktiva medlemmar går att välja, och backenden avgör vilka datum som gäller.
- **Tidigare och kommande uppdrag** (en tabell i designförslaget) visas inte: backenden har ingen endpoint för dem.
- **Inget E2E-test** för att utse: det byter innehavare av kontot Dokumenterare och loggar ut dess sessioner, vilket
  fäller de andra E2E-testerna som använder den sparade inloggningen. Reglerna testas i backenden och sidan i Vitest.

### Konto (grenen `prototyp/design`)

- **Sidan** (`/account`, Admin och Dokumenterare) visar vem som är inloggad och rollen, byte av det egna lösenordet och
  utloggning. Formuläret (`auth/ChangePasswordForm.tsx`) är detsamma som vid det tvingade bytet.
- **Engångskoder** (`POST /accounts/{id}/setup-code`) finns inte på sidan: inget API ger kontonas id. Det kräver en ny
  endpoint i backenden (görs på main).
- **Inget nytt E2E-test** för bytet på Konto: det skulle byta E2E-kontots lösenord och logga ut den sparade
  inloggningen som de andra testerna använder. Samma formulär prövas i `forsta-inloggningen.spec.ts`.

### Språk (grenen `prototyp/design`)

På main är admin-appen bara på svenska ([Flerspråkighet](02-hemsida.md#flerspråkighet-svenska-och-arabiska)). Prototypen
prövar svenska och arabiska även i admin-appen.

- **Växeln** Svenska | العربية finns på inloggningen och överst i appen. Valet sparas i webbläsaren (`localStorage`,
  nyckeln `ikft.sprak`) och sätter `lang` och `dir` på `<html>`, så att hela sidan vänds höger-till-vänster på arabiska.
- **Fasta texter** ligger i `admin/src/i18n/sv.ts` och `ar.ts`. `sv.ts` avgör vilka nycklar som finns, och typkontrollen
  stoppar en arabisk fil som saknar en nyckel. Ett test kontrollerar att platshållarna (`{name}`) är desamma. Sidor
  hämtar texterna med `useT()`, datum med `useFormatDate()` (arabiska månadsnamn, västerländska siffror).
- **Fel från backenden** är på svenska. Nätverksfel, serverfel, för många försök och misslyckad inloggning har egna
  texter på båda språken (`failureText`). Övriga fel, och fel per fält, visas med backendens svenska text.
- **Ikoner med riktning** (utloggningens pil) vänds med `rtl:-scale-x-100`.
- **De arabiska texterna är ett utkast.** Bara meny, Översikt och roller kommer ur designförslaget. En person med
  arabiska som modersmål i föreningen ska läsa igenom `ar.ts` innan appen används på arabiska.

### Skisser av senare faser (grenen `prototyp/design`)

Föreningen ska kunna klicka igenom hela systemet innan Fas 2–5 byggs. Skisserna ligger i `admin/src/mockups/`, har
påhittad exempeldata, gör inga anrop och sparar inget. De byts ut en i taget mot riktiga sidor.

| Adress | Skiss | Roll | Fas |
|---|---|---|---|
| `/sessions`, `/sessions/attendance` | Sammankomster och Registrera närvaro | Admin, Dokumenterare | 2 |
| `/groups` | Verksamheter | Admin | 2 |
| `/meetings`, `/meetings/:id` | Möten och ett protokoll | Admin, Dokumenterare | 3 |
| `/website` | Import av bönetider | Admin | 4 |
| `/website/articles` | Artiklar | Admin | 5 |
| `/reports` | Rapporter | Admin | 5 |

- **Märkning:** alla skisser använder `MockupPage`, som visar en remsa med fasen. I menyn står "Skiss" vid sektioner med
  `phase` i `navigation.ts`. Knappar som skulle spara (`MockupAction`) säger att inget sparades.
- **Beräkningarna** av bidrag, rapport och filkontroll (`grantStatus.ts`, `report.ts`, `prayerImport.ts`) är bara till för
  skisserna. I det riktiga systemet räknar backenden. Rapporten tar inte hänsyn till hemkommun, medlemsavgift eller
  taken per vecka och år, och det står på sidan.
- **"I dag"** i Sammankomster är alltid tisdag 22 december 2026, inte måndag som i designförslaget, eftersom tisdagen har
  två verksamheter i schemat. `data.test.ts` kontrollerar att varje sammankomst följer verksamhetens veckodag och starttid.
- **Närvarolistan** visar åldersgrupp och inte exakt ålder som i designförslaget, eftersom Dokumenteraren bara ska se namn
  och åldersgrupp ([Säkerhet](05-sakerhet-och-gdpr.md#säkerhet-och-dataskydd)).
- **Översikt** har inga skissade siffror, eftersom den visar riktiga uppgifter.
- **Texterna** ligger i `i18n/mockups.sv.ts` och `mockups.ar.ts`. Arabiskan är ett utkast.
- **Tester:** beteendet i Vitest. `e2e/tests/skisser.spec.ts` kör axe och kontrollerar sidledsskroll på varje skiss, och
  registrerar närvaro som Dokumenterare.

### Körmiljö

- **Lokalt:** Vite-servern proxar `/api` till backenden på `localhost:8080`, så webbläsaren ser en enda ursprung och
  cookies (`Secure`, `SameSite=Strict`) fungerar. Chromium och Firefox tillåter `Secure`-cookies på `localhost`.
  Kontrollerat i Chromium via proxyn (#47): `__Host-XSRF-TOKEN` sätts redan av det första `GET /auth/me` (även när
  svaret är 401), inloggningscookien och förnyelsecookien sätts och skickas, och CSRF-token byts vid inloggning och
  förnyelse. Därför läser klienten token vid varje anrop.
- **Drift:** `admin.<domän>.se` serverar de byggda filerna och `/api` från samma ursprung bakom en omvänd proxy. Ingen CORS.

### Layout

En app med **vertikal navigering till vänster** och innehållet till höger, som i ett SaaS-system. På mobil blir
navigeringen en utfällbar meny. Innehållet i varje sektion har en sidrubrik, en rad med handlingar och sedan
tabellen eller formuläret. Navigeringen visar bara det rollen får använda och bara det som är byggt. På grenen
`prototyp/design` visar den även skisserna av senare faser, märkta "Skiss".

| Sektion | Roll | Innehåll | Fas |
|---|---|---|---|
| Översikt | Admin, Dokumenterare | Aktiv dokumenterare, påminnelse om nästa års dokumenterare (Admin), snabbval. Dokumenteraren får senare dagens sammankomster. | 1 |
| Sammankomster | Admin, Dokumenterare | Dagens sammankomster, närvaro, lista och detalj med bidragsstatus. | 2 |
| Möten | Admin, Dokumenterare | Möten, protokoll, beslut och bilagor. | 3 |
| Medlemmar | Admin (Dokumenterare ser namn och åldersgrupp) | Register, föreningsroller, moskéavgift via FIFS, inaktivera och aktivera. | 1 |
| Dokumenterare | Admin | Utse ordinarie och tillfällig dokumenterare, avsluta tillfälligt uppdrag. | 1 |
| Verksamheter | Admin | Grupper med schema och publiceringsflagga. | 2 |
| Hemsidan | Admin | Bönetider (import och rättning), artiklar, bilder. | 4–5 |
| Rapporter | Admin | Verksamhetsberättelse, statistik, export. | 5 |
| Ändringslogg | Admin | Ändringar per post. | 1 |
| Konto | Admin, Dokumenterare | Byt lösenord, skapa engångskod (Admin), logga ut. | 1 |

Dokumenteraren har bara ett urval: Översikt, Sammankomster, Möten, Medlemmar (skrivskyddat) och Konto.

**Skalet** (`admin/src/app/AppShell.tsx`) har sidans enda `<main>`, en länk för att hoppa till innehållet, och vem som
är inloggad med utloggning längst ned i navigeringen. Sektionerna står i `admin/src/app/navigation.ts` med de roller
som får använda dem. Adresserna är på engelska: `/` (Översikt), och för bara Admin `/documenters` och `/audit-log`.
Sidorna för bara Admin ligger bakom `RequireRole`: en Dokumenterare som går dit får sidan "Ingen behörighet", och en
utloggad skickas till inloggningen. De två finns som platshållare redan från #49, så att spärren gäller från början,
men visas i navigeringen först när de är byggda.

### Första sidorna

1. Inloggning, och därefter tvingat lösenordsbyte (klart, #48).
2. Skal med navigering, och Översikt (klart, #49).
3. Medlemmar, Dokumenterare, Ändringslogg och Konto.

Det första E2E-flödet är första inloggningen med tvingat lösenordsbyte
([Teststrategi](07-teststrategi.md#nivå-4-e2e-med-playwright)).

## Hemsidan

### Teknik

- **Astro**, statiskt förrenderad där det går, med små öar av JavaScript bara där det behövs (nästa bön,
  språkväljare).
- **Adresser:** `/sv/...` och `/ar/...` ([Flerspråkighet](02-hemsida.md#flerspråkighet-svenska-och-arabiska)).
  Fasta texter i översättningsfiler. `dir="rtl"` på arabiska.
- **Data:** tills det publika API:et finns läser sidorna påhittad exempeldata ur JSON-filer i `web/`. Samma
  datalager byts sedan mot anrop till `/api/v1/public/*`. Exempeldatan innehåller aldrig riktiga personer.
- **Bönetider:** dagens tider med nästa bön markerad, månadstabell och en utskriftsvänlig version. Föreningens
  Excel-fil importeras av backenden i Fas 4 ([Bönetider](02-hemsida.md#bönetider-import-och-visning)). Tills
  dess visas exempeldata.

### Prototypen (grenen `prototyp/design`)

Hemsidan finns som prototyp i `web/` (Astro 7, strikt TypeScript, statisk), med designförslaget i
[design/README.md](../design/README.md). Allt är påhittad exempeldata, och varje sida säger det i en etikett:
längst ned i hjälten på startsidan, och sist i innehållet på de andra. Sidorna har `noindex`.

- **Byggt:** startsidan (hjälte med stjärnmönster, "Bönetider i dag" med nästa bön och nedräkning, veckans verksamhet,
  rutorna Stöd moskén och Bli medlem), Bönetider (en sida per månad, föregående och nästa månad, utskrift,
  fredagar markerade), Verksamhet, Stöd moskén och Bli medlem.
- **Verksamhet** är ett veckoschema med måndag först: sju kolumner på bred skärm och en lista per dag på mobil.
  Filterknapparna (Alla, Barn, Unga, Vuxna, Kvinnor) har `aria-pressed`, och verksamhet för alla syns i varje filter.
  Utan JavaScript visas hela schemat och inga knappar. Rutan "Kontakta oss" leder till Om oss.
- **Artiklar** är en lista och en sida per artikel (`/sv/artiklar/<id>/`), och de tre senaste visas på startsidan. En
  artikel skrivs på ett språk och visas under båda, med märkningen "På arabiska" eller "بالسويدية". Artikeln
  byggs av block (`src/data/article.ts`): mellanrubrik, stycke, citat, lista och bild. Bilderna är tecknade SVG-motiv
  (`ArticleImage.astro`) tills föreningen har egna. Texterna är påhittade (`example/articles.ts`), märkta "Påhittad
  exempelartikel", och inte desamma som i admin-appens skiss av Artiklar. Koranverser, hadither och artikeln om kvinnans
  ställning ska granskas av en kunnig person innan något liknande publiceras.
- **Om oss** har kontaktuppgifter och styrelse, bara med platshållare. Kartan i specifikationen är inte med, eftersom en
  inbäddad karta anropar en annan webbplats.
- **Stöd moskén** förklarar moskéavgiften enligt [Medlemskap](03-bidragsregler.md#medlemskap-föreningen-och-moskéavgiften-via-fifs)
  och länkar till FIFS. Swish och Bankgiro är platshållare. **Bli medlem** säger att processen inte är bestämd än.
- **Adresser:** `/sv/...` och `/ar/...` byggs av sidorna under `src/pages/[lang]/` (`getStaticPaths`), inte av Astros
  i18n-routing. `/` skickar vidare till `/sv/`, och `/sv/bonetider/` till innevarande månad, till exempel
  `/sv/bonetider/2026-12/`. Språkväljaren är en länk till samma sida på det andra språket.
- **Sidhuvudet** är en mörkgrön rad med märket, menyn (Bönetider, Verksamhet, Artiklar, Om oss, Bli medlem) och till
  höger språkväljaren, Logga in och guldknappen Stöd moskén. Raden är bredare än innehållet (1440 px). Under 1280 px
  ligger menyn och Logga in bakom en menyknapp (`<details>`, fungerar utan JavaScript). På mobil ligger även Stöd moskén
  där, och föreningens långa namn döljs för ögat.
- **Sidfoten** har föreningen, länkar till sidorna, kontaktuppgifter, Swish och Bankgiro.
- **Inloggningen** nås bara från sidhuvudet, och varken hemsidan eller inloggningssidan säger vad systemet innehåller
  eller vilka roller som finns. Inloggningssidan visar en koranvers (55:60). Det är bara försiktighet, inte ett skydd:
  repot är publikt, och texterna finns i admin-appens JavaScript. Skyddet ligger i backenden.
- **Data:** `src/data/index.ts` är det enda stället sidorna hämtar data från, så att det kan bytas mot
  `/api/v1/public/*` i Fas 4. Bönetiderna (`src/data/example/prayer-times.json`, december 2026 till december 2027)
  räknas fram av `scripts/generate-example-prayer-times.ts` (`npm run gen:example-data`) med solformler för
  Trollhättan och "en sjundedel av natten" för fajr och isha. De är inte moskéns tider. Verksamheten ligger i
  `activities.json`. Moskéns riktiga tider finns i Mawaqit, som inte har något öppet API. De ska importeras som CSV eller
  Excel ([Bönetider](02-hemsida.md#bönetider-import-och-visning)), inte bäddas in från Mawaqit.
- **Nästa bön och dagens rad** räknas i webbläsaren, eftersom en statisk sida inte vet vilken dag det är. Allt räknas i
  Europe/Stockholm (`src/lib/stockholm.ts`, `src/lib/prayer.ts`). Soluppgången är ingen bön, efter isha är nästa bön
  morgondagens fajr, och en bön vars minut har börjat räknas som passerad. Nedräkningen (`src/lib/countdown.ts`) böjer
  de arabiska orden efter talet.
- **Utseende:** vanlig CSS i Astro-komponenterna, ingen Tailwind. Designvariablerna i `src/styles/tokens.css` är
  kopierade från admin-appen, inte delade. Typsnitten Inter, Source Serif 4, IBM Plex Sans Arabic och Noto Naskh Arabic
  ligger som egna filer (fontsource).
- **Texter** ligger i `src/i18n/sv.ts` och `ar.ts`, med samma mönster som admin-appen. De arabiska texterna utanför
  designförslaget är ett utkast, liksom de arabiska ordformerna i nedräkningen och ordningen på tidsintervall
  ("16:00–17:30") höger-till-vänster. De ska granskas av en person med arabiska som modersmål.
- **Tester:** Vitest för logiken (`src/**/*.test.ts`, i tidszonen America/New_York så att svensk tid bevisas), bland
  annat att exempeltiderna följer importens regler. E2E ligger i `e2e/tests-web/` med en egen konfiguration
  (`playwright.web.config.ts`, `npm run test:web`), som bygger sidan och inte behöver någon backend: nästa bön med fast
  klocka, dagens rad i månadstabellen, språkbytet, filtret, sidorna utan JavaScript, och för varje huvudsida på båda språken ett axe-test, inga anrop till andra webbplatser
  och ingen sidledsskroll på en smal telefon.
- **CI:** [web-ci.yml](../.github/workflows/web-ci.yml) kör lint, `astro check`, Vitest och bygge, och E2E i ett eget
  jobb, vid push till `prototyp/design` och i varje PR.

### Sidor

Enligt [Sidor](02-hemsida.md#sidor): Startsida, Bönetider, Verksamhet, Artiklar, Stöd moskén, Bli medlem och
Om oss/Kontakt, samt en diskret länk till inloggningen i sidfoten.

### Utseende

Föreningen har ännu inte gett någon förebild (mappen `design/` är tom), så första versionen är ett förslag som
de får tycka till om. Riktningen: **ett studie- och lärandeställe, varmt och seriöst**. Det ska inte likna en
webbshop, ett storföretag eller en generisk AI-mall.

- **Känsla:** kursplan, bibliotek och lärosäte. Lugn och läsbar, med text och tabeller i centrum.
- **Färger:** varm, ljus pappersbakgrund, mörk bläckfärg för text och en dämpad grön som accent. Få färger.
- **Typsnitt:** en seriffad rubrikfont och en ren sans för brödtext. För arabiska ett typsnitt med bra Naskh-stöd.
  Typsnitten ligger lokalt i appen.
- **Former:** tunna linjer, tabeller och mycket luft. Inga kort med skuggor, inga gradienter, inga
  glaseffekter, inga stockbilder och inga rader med generiska ikoner.
- **Verksamhet** visas som ett **schema**: veckodag, tid, målgrupp och plats, som i en kursplan.
- **Startsidan** börjar med dagens bönetider och nästa bön, sedan veckans verksamhet och senaste artiklarna.
  "Stöd moskén" och "Bli medlem" är två tydliga men lugna knappar.
- **Mobil först.** De flesta besökare använder telefon.

När föreningen har skickat en förebild, logotyp och texter läggs de i `design/` och utseendet justeras mot dem.

## Läget på grenen `prototyp/design` (2026-12-24)

Prototypen är klar att visa för föreningen. Alla fem steg är byggda:

| Steg | Innehåll | Data |
|---|---|---|
| 1 | Nytt utseende i admin-appen | Riktig backend |
| 2 | Svenska och arabiska i admin-appen | – |
| 3 | Medlemmar, Dokumenterare och Konto | Riktig backend |
| 4 | Hemsidan: startsida, Bönetider, Verksamhet, Stöd moskén, Bli medlem | Exempeldata |
| 5 | Skisser av Fas 2–5 i admin-appen | Exempeldata, inget sparas |

**Visa prototypen** (kommandona står i [CLAUDE.md](../CLAUDE.md#kommandon)):

- Hemsidan: `npm run dev` i `web/`, `localhost:4321`. Behöver inget annat.
- Admin-appen: Docker, backenden med profilen `e2e` och `npm run dev` i `admin/`, i den ordningen. Logga in på
  `localhost:5173/login` med testkontona i `e2e/support/konton.ts`. "Logga in" på hemsidan leder dit och fungerar bara
  när admin-appen är igång. Databasen är tillfällig: det man lägger till försvinner när backenden stoppas.

**Kvar:**

1. Föreningen provar och tycker till. Frågorna till dem står i [Öppna frågor](06-oppna-fragor.md).
2. En person med arabiska som modersmål läser `web/src/i18n/ar.ts`, `admin/src/i18n/ar.ts` och `mockups.ar.ts`, och de
   arabiska texterna i exempeldatan.
3. Överföringen till `main` enligt planen nedan. Grenen mergas inte som den är.

### Plan: vad som flyttas till `main` (beslutad 2026-12-29)

De färdiga sidorna i admin-appen flyttas nu, med färgerna från `main` och bara på svenska. Utseendet, arabiskan och
hemsidan väntar på föreningen.

| Del | När |
|---|---|
| Byggstenar i `admin/src/ui/` och den svenska textfilen | Nu, först |
| Medlemmar, Dokumenterare och Konto | Nu |
| Utseendet: mörkgrönt och guld, typsnitt och ny meny | När föreningen har sagt ja |
| Arabiska i admin-appen | När en person med arabiska som modersmål har läst texterna |
| Hemsidan (`web/`) | När föreningen har sagt ja till utseende och texter |
| Skisserna (`admin/src/mockups/`) | Aldrig. De är förlagor när Fas 2–5 byggs |

Ordning, med en gren och en PR per steg:

1. Ta ställning till de öppna PR:erna #61 och #62 (säkerhetsvarningar i `admin/package-lock.json`) och #66 (#28).
2. Grunden, i ett nytt issue: byggstenarna och textfilen, med neutrala färger och utan språkväxlare. `AppShell`,
   inloggningen och Översikt blandar utseende, språk och funktion, så de ändras så lite som möjligt.
3. #50 Medlemmar. Kvar att göra: E2E som öppnar mobilmenyn.
4. #51 Dokumenterare. Kvar att göra: en varning före byte av innehavare (sessionerna loggas ut och den nya måste byta
   lösenord), och E2E där Admin utser en dokumenterare. Testet får inte fälla andra test som använder Dokumenterarens
   sparade inloggning.
5. #52 Ändringslogg och konto. Kvar att göra: engångskoden, som kräver att backenden visar kontots id. Kan delas i två
   PR:er.
6. Efter föreningens svar: utseendet, och sedan hemsidan (#53).

Arbetet görs i huvudmappen. Filerna hämtas i sin slutversion från `prototyp/design`, inte commit för commit, eftersom
senare commits rättar tidigare fel. `navigation.ts`, `routes.tsx` och `sv.ts` anpassas för hand, så att inga skisser
följer med.

## Beslut som är tagna

- Admin-appen är React och Vite, hemsidan är Astro (beslutat 2026-11-18).
- Admin-appen byggs före hemsidan, men hemsidan får en prototyp med exempeldata så att föreningen kan reagera tidigt.
- OpenAPI-typerna genereras med springdoc och `openapi-typescript`.

## Öppet

- Föreningens önskemål om utseende, logotyp och texter ([Öppna frågor](06-oppna-fragor.md)).
- Om hemsidan och admin-appen ska dela designvariabler (färger, typsnitt) eller ha var sin uppsättning.
  Admin-appen är ett verktyg och behöver inte se ut som hemsidan. På grenen `prototyp/design` är de kopierade.
