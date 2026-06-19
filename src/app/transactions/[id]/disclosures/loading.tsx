import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <Skeleton className="h-8 w-36" />
      <div className="mt-6 flex flex-col gap-3">
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
    </main>
  );
}
