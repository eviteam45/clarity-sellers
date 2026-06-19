import { Suspense } from "react";
import { StageNav } from "@/components/transactions/stage-nav";
import { OfflineNotice } from "@/components/realtime/offline-notice";

export default function TransactionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <Suspense fallback={<div className="h-10 border-b border-border" />}>
        <StageNav />
      </Suspense>
      <div className="mx-auto w-full max-w-3xl px-8">
        <OfflineNotice />
      </div>
      {children}
    </div>
  );
}
