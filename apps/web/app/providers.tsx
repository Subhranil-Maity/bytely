"use client";

import { AuthProvider } from "../lib/hooks/use-auth";
import { ToastProvider } from "@repo/ui/toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>{children}</ToastProvider>
    </AuthProvider>
  );
}
