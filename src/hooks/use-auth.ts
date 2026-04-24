import { useMemo, useState } from "react";
import { authApi, getSession, setSession, type AuthSession } from "@/lib/api";

export const useAuth = () => {
  const [session, setSessionState] = useState<AuthSession | null>(() => getSession());

  const updateSession = (next: AuthSession | null) => {
    setSession(next);
    setSessionState(next);
  };

  return useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      async login(email: string, password: string) {
        const next = await authApi.login(email, password);
        updateSession(next);
        return next;
      },
      async logout() {
        await authApi.logout();
        updateSession(null);
      }
    }),
    [session]
  );
};

