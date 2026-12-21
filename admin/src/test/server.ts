import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

import { currentAssignment, endpoint } from "./mocks";

/**
 * Svar som gäller i alla tester. Startsidan (Översikt) hämtar aktiv dokumenterare, så varje test som renderar `/` gör
 * det anropet. Som standard är ingen utsedd. Ett test som behöver något annat lägger till eget svar med `server.use`.
 */
const defaultHandlers = [
  http.get(endpoint("/api/v1/documenter-assignment/current"), () => HttpResponse.json(currentAssignment())),
];

/** MSW-servern som tar emot alla nätverksanrop i testerna. Varje test lägger till sina egna svar med `server.use`. */
export const server = setupServer(...defaultHandlers);
