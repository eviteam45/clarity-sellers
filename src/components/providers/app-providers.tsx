"use client";

import { Suspense } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/query/client";
import { RealtimeProvider } from "@/components/realtime/realtime-provider";
import { Toaster } from "@/components/notifications/toaster";
import { WebVitals } from "@/components/observability/web-vitals";
import { CommandPalette } from "@/components/command-palette/command-palette";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <RealtimeProvider>
        <TooltipProvider delayDuration={200}>
          {children}
          <Toaster />
          <Suspense fallback={null}>
            <CommandPalette />
          </Suspense>
          <WebVitals />
        </TooltipProvider>
      </RealtimeProvider>
    </QueryClientProvider>
  );
}
