import { useEffect, useRef } from "react";
import { useAuth } from "@clerk/react";
import { setAuthTokenGetter } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";

// Feeds the Clerk session token to the fetch layer and drops cached data when the account changes,
// so one user's results never render for the next person on this browser.
export default function AuthBridge({ children }: { children: React.ReactNode }) {
  const { getToken, userId, isLoaded } = useAuth();
  setAuthTokenGetter(userId ? () => getToken() : null);

  const lastUser = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!isLoaded) return;
    if (lastUser.current !== undefined && lastUser.current !== userId) queryClient.clear();
    lastUser.current = userId ?? null;
  }, [isLoaded, userId]);

  return <>{children}</>;
}
