/**
 * Adresser utanför hemsidan. I drift ligger admin-appen på en egen subdomän (docs/02-hemsida.md, Inloggning från
 * hemsidan). I prototypen pekar inloggningen på admin-appens Vite-server.
 */
export const ADMIN_LOGIN_URL = "http://localhost:5173/login";

/** FIFS sida för moskéavgift via Skatteverket. Hemsidan hanterar inga uppgifter i den processen. */
export const FIFS_URL = "https://medlem.fifs.se/IKFT";
