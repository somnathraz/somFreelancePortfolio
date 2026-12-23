"use client";

import { usePathname } from "next/navigation";

/** Skips tracking, session recording and chat on /leads, which shows client details. */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/leads" || pathname?.startsWith("/leads/")) return null;
  return <>{children}</>;
}
