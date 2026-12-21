import { useMutation } from "@tanstack/react-query";

import { FailureError, outcome } from "../api/errors";
import { setSession, useApi, useServices } from "../app/services";

/**
 * Loggar ut: rensar cookies hos backenden och gör kontot till "utloggat", varpå `RequireSession` skickar användaren
 * till inloggningen. Övrig cachad data tas bort, så att nästa användare i samma webbläsare inte ser den.
 * Misslyckas anropet förblir användaren inloggad, och felet finns i `error`.
 */
export function useLogout() {
  const api = useApi();
  const { queryClient } = useServices();
  return useMutation<void, FailureError>({
    mutationFn: async () => {
      const result = await outcome(() => api.POST("/api/v1/auth/logout"));
      if (!result.ok) {
        throw new FailureError(result.failure);
      }
    },
    onSuccess: () => {
      setSession(queryClient, null);
    },
  });
}
