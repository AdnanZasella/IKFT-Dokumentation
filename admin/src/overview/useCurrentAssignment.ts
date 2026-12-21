import { useQuery } from "@tanstack/react-query";

import type { components } from "../api/schema";
import { useApi } from "../app/services";

/** Svaret från `GET /documenter-assignment/current`. `nextYearAssigned` och `reminder` finns bara för Admin. */
export type CurrentAssignment = components["schemas"]["CurrentAssignmentResponse"];

/** Cache-nyckeln. Den som utser eller avslutar ett uppdrag (#51) ogiltigförklarar den, så att Översikt hämtar på nytt. */
export const CURRENT_ASSIGNMENT_KEY = ["documenter-assignment", "current"] as const;

/** Aktiv dokumenterare i dag, eller att inget uppdrag är satt. */
export function useCurrentAssignment() {
  const api = useApi();
  return useQuery({
    queryKey: CURRENT_ASSIGNMENT_KEY,
    queryFn: async (): Promise<CurrentAssignment> => {
      const { data, response } = await api.GET("/api/v1/documenter-assignment/current");
      if (!data) {
        throw new Error(`GET /documenter-assignment/current svarade ${String(response.status)}`);
      }
      return data;
    },
  });
}
