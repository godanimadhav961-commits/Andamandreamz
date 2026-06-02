import { Skeleton } from "@/components/ui/skeleton";

/** Full-page skeleton loader used as Suspense fallback during lazy route loading */
export default function SkeletonPage() {
  return (
    <div className="min-h-screen bg-background animate-in fade-in duration-300">
      {/* Nav bar skeleton */}
      <div className="h-16 border-b flex items-center px-6 gap-4">
        <Skeleton className="h-8 w-32 rounded-lg" />
        <div className="flex-1" />
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
      {/* Hero skeleton */}
      <div className="px-6 pt-12 pb-8 max-w-5xl mx-auto space-y-5">
        <Skeleton className="h-10 w-3/4 rounded-xl" />
        <Skeleton className="h-5 w-1/2 rounded-lg" />
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-11 w-36 rounded-full" />
          <Skeleton className="h-11 w-28 rounded-full" />
        </div>
      </div>
      {/* Cards skeleton */}
      <div className="px-6 max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-12">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border bg-card p-4 space-y-3">
            <Skeleton className="aspect-[16/9] rounded-lg w-full" />
            <Skeleton className="h-5 w-3/4 rounded" />
            <Skeleton className="h-4 w-1/2 rounded" />
            <div className="flex justify-between items-center pt-1">
              <Skeleton className="h-4 w-16 rounded" />
              <Skeleton className="h-8 w-24 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Slim skeleton for admin pages that already have the sidebar */
export function AdminPageSkeleton() {
  return (
    <div className="space-y-4 p-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48 rounded" />
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border bg-card p-5 space-y-2">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-7 w-32 rounded" />
            <Skeleton className="h-3 w-20 rounded" />
          </div>
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-xl" />
      <div className="grid sm:grid-cols-2 gap-4">
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    </div>
  );
}
