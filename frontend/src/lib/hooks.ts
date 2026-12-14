import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Me } from "@/lib/types";

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : format(d, "d MMM yyyy");
}

// Signed-in user's own record (role comes from the server, never the client).
export function useMe(enabled = true) {
  return useQuery({ queryKey: ["me"], queryFn: () => apiGet<Me>("/me"), enabled, retry: 1 });
}
