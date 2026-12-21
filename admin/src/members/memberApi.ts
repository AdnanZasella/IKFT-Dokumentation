import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FailureError, outcome } from "../api/errors";
import type { components } from "../api/schema";
import { useApi } from "../app/services";

/** En rad i `GET /members`. Admin får `MemberAdminListItem`, en Dokumenterare bara namn och åldersgrupp. */
export type MemberListItem = components["schemas"]["MemberListItem"];
export type MemberAdminListItem = components["schemas"]["MemberAdminListItem"];
export type MemberDetails = components["schemas"]["MemberDetails"];
export type MemberRequest = components["schemas"]["MemberRequest"];
export type MemberRoleRequest = components["schemas"]["MemberRoleRequest"];
export type AuditEntry = components["schemas"]["AuditEntry"];

/** Admin-raden har status och hemkommun. Dokumenterarens rad har bara namn och åldersgrupp. */
export function isAdminItem(item: MemberListItem): item is MemberAdminListItem {
  return "status" in item;
}

export const MEMBERS_KEY = ["members"] as const;
const memberKey = (id: string) => [...MEMBERS_KEY, id] as const;
const AUDIT_KEY = ["audit-log"] as const;
const memberAuditKey = (id: string) => [...AUDIT_KEY, "MEMBER", id] as const;

/** Kör ett anrop och ger svaret, eller kastar ett `FailureError` som sidan kan visa på valt språk. */
async function call<D>(request: () => Promise<{ data?: D; error?: unknown; response: Response }>): Promise<D> {
  const result = await outcome(request);
  if (!result.ok) {
    throw new FailureError(result.failure);
  }
  return result.data as D;
}

/** Alla medlemmar som rollen får se. Admin får både aktiva och inaktiva, och filtrerar i sidan. */
export function useMembers() {
  const api = useApi();
  return useQuery({
    queryKey: MEMBERS_KEY,
    queryFn: () => call(() => api.GET("/api/v1/members")),
  });
}

export function useMember(id: string) {
  const api = useApi();
  return useQuery({
    queryKey: memberKey(id),
    queryFn: () => call(() => api.GET("/api/v1/members/{id}", { params: { path: { id } } })),
  });
}

/** Ändringsloggen för en medlem, senaste ändringen först. */
export function useMemberAuditLog(id: string) {
  const api = useApi();
  return useQuery({
    queryKey: memberAuditKey(id),
    queryFn: () => call(() => api.GET("/api/v1/audit-log", { params: { query: { entity: "MEMBER", id } } })),
  });
}

/** Efter en ändring är listan, medlemmen och loggen inaktuella och hämtas på nytt. */
function useInvalidateMembers() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: MEMBERS_KEY }),
      queryClient.invalidateQueries({ queryKey: AUDIT_KEY }),
    ]);
}

/** Skapar en medlem (utan `id`) eller sparar en befintlig. Svaret är medlemmen som den blev. */
export function useSaveMember(id?: string) {
  const api = useApi();
  const invalidate = useInvalidateMembers();
  return useMutation<MemberDetails, FailureError, MemberRequest>({
    mutationFn: (body) =>
      id
        ? call(() => api.PUT("/api/v1/members/{id}", { params: { path: { id } }, body }))
        : call(() => api.POST("/api/v1/members", { body })),
    onSuccess: invalidate,
  });
}

/** Inaktiverar medlemmen. Medlemmar raderas aldrig. */
export function useDeactivateMember(id: string) {
  const api = useApi();
  const invalidate = useInvalidateMembers();
  return useMutation<void, FailureError>({
    mutationFn: () => call(() => api.DELETE("/api/v1/members/{id}", { params: { path: { id } } })),
    onSuccess: invalidate,
  });
}

export function useAddRole(id: string) {
  const api = useApi();
  const invalidate = useInvalidateMembers();
  return useMutation<unknown, FailureError, MemberRoleRequest>({
    mutationFn: (body) => call(() => api.POST("/api/v1/members/{id}/roles", { params: { path: { id } }, body })),
    onSuccess: invalidate,
  });
}

/** Markerar att moskéavgiften via FIFS är betald för året. Ett andra anrop behåller det första datumet. */
export function useMarkFifsFee(id: string) {
  const api = useApi();
  const invalidate = useInvalidateMembers();
  return useMutation<unknown, FailureError, number>({
    mutationFn: (year) =>
      call(() => api.PUT("/api/v1/members/{id}/fifs-fees/{year}", { params: { path: { id, year } } })),
    onSuccess: invalidate,
  });
}
