import { useMutation, useQueryClient } from "@tanstack/react-query";

import { callOrThrow, type FailureError } from "../api/errors";
import type { components } from "../api/schema";
import { useApi } from "../app/services";
import { CURRENT_ASSIGNMENT_KEY } from "../overview/useCurrentAssignment";

export type Appointment = components["schemas"]["AppointmentResponse"];

/** Efter en ändring hämtas dagens uppdrag (Översikt och den här sidan) och ändringsloggen på nytt. */
function useInvalidateAssignment() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: CURRENT_ASSIGNMENT_KEY }),
      queryClient.invalidateQueries({ queryKey: ["audit-log"] }),
    ]);
}

/** Utser ordinarie dokumenterare från startdatumet till och med 31 december samma år. */
export function useAppointOrdinary() {
  const api = useApi();
  const invalidate = useInvalidateAssignment();
  return useMutation<Appointment, FailureError, { memberId: string; startDate: string }>({
    mutationFn: (body) => callOrThrow(() => api.POST("/api/v1/documenter-assignment", { body })),
    onSuccess: invalidate,
  });
}

/** Utser tillfällig dokumenterare från i dag till och med slutdatumet. */
export function useAppointTemporary() {
  const api = useApi();
  const invalidate = useInvalidateAssignment();
  return useMutation<Appointment, FailureError, { memberId: string; endDate: string }>({
    mutationFn: (body) => callOrThrow(() => api.POST("/api/v1/documenter-assignment/temporary", { body })),
    onSuccess: invalidate,
  });
}

/** Avslutar det pågående tillfälliga uppdraget från och med i dag. */
export function useEndTemporary() {
  const api = useApi();
  const invalidate = useInvalidateAssignment();
  return useMutation<unknown, FailureError>({
    mutationFn: () => callOrThrow(() => api.DELETE("/api/v1/documenter-assignment/temporary")),
    onSuccess: invalidate,
  });
}
