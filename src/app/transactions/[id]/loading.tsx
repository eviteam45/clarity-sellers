import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-8 h-40 w-full" />
    </main>
  );
}
