# Design

Förebilden för admin-appens och hemsidans utseende. Ett förslag som föreningen ska tycka till om, inte ett beslut:
[docs/08-frontend.md](../docs/08-frontend.md) gäller tills förslaget är godkänt och planen uppdaterad.

## Förslaget

Designförslaget (13 vyer, svenska och arabiska) ligger som en designyta i Claude:
<https://claude.ai/artifact/CJoFpV3gqNJts4vBcwbHqM>. Länken kräver att ägaren har delat ytan.

Vyerna:

- **Admin-appen:** Översikt (svenska och arabiska), Medlemmar, Dokumenterare, Registrera närvaro (Fas 2),
  Ändringslogg, Inloggning och mobil med menyn öppen.
- **Hemsidan:** Startsida (svenska och arabiska), Bönetider (månad), Verksamhet (veckoschema) och startsidan på mobil
  (arabiska).

All data i förslaget är påhittad. Swish, bankgiro och adress är platshållare.

## Utseende

Inspirerat av ett annat system för koranskolor: mörk sidomeny, guld på aktivt val, ljus bakgrund och vita kort.
Inget är kopierat (text, namn, logotyp).

| Del | Värde |
|---|---|
| Mörkgrön (sidomeny, knappar, rubriker) | `#0f3b2e`, hover `#174a3a` |
| Guld (aktivt menyval, accent) | `#c9a24a`, ljusare på grönt `#e6c77a` |
| Papper (bakgrund) | `#f6f4ee` |
| Kort | vitt, kant `#e4e0d5`, rundning 12–18 px, ingen skugga |
| Text | `#14231c`, dämpad `#55605a` |
| Påminnelse | bakgrund `#fbf1d9`, kant `#d9b45f`, text `#4a3608` |
| Status | grön `#e3efe7`/`#1d5b3f`, gul `#fbf1d9`/`#6b4e0f`, grå `#eeebe2`/`#44504a` |

- **Kontrast:** guld används som bakgrund med mörkgrön text, aldrig som text på vitt. Alla textpar ger minst 4,5:1.
- **Typsnitt:** Inter för svenska, IBM Plex Sans Arabic för arabiska. Hemsidans rubriker: Source Serif 4 (svenska)
  och Noto Naskh Arabic (arabiska). I appen ligger typsnitten som egna filer, inte hos Google.
- **Språk:** en växel Svenska | العربية överst. Arabiska vänder hela sidan (`dir="rtl"`), med sidomenyn till höger.
- **Mönster:** en stilla åttauddig stjärna i guld på de gröna ytorna på hemsidan och inloggningen.
- **Mobil:** sidomenyn blir en knapp som fäller ut menyn över sidan.

## Förebilder som inte checkas in

`design/referens-privat/` står i `.gitignore`. På grenen `prototyp/design` ligger där skärmbilder av de 13 vyerna i
designförslaget. Skärmbilderna från förebilden visar andras namn och produkt och ligger utanför repot. Inget av det får
hamna i det publika repot.
