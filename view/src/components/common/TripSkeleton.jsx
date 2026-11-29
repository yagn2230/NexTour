import SkeletonCard from "./SkeletonCard";

export default function TripSkeleton({ count = 4, variant = "grid" }) {
  if (variant === "detail") {
    return (
      <div role="status" aria-label="Loading trip details" className="animate-pulse">
        <span className="sr-only">Loading trip details…</span>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <div className="h-[300px] rounded-3xl bg-slate-200 sm:h-[440px]" />
            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6">
              <div className="h-5 w-1/3 rounded bg-slate-200" />
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-5/6 rounded bg-slate-100" />
              <div className="h-3 w-2/3 rounded bg-slate-100" />
            </div>
            <div className="h-48 rounded-3xl border border-slate-200 bg-white" />
          </div>
          <div className="h-72 rounded-3xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  if (variant === "carousel") {
    return (
      <div role="status" aria-label="Loading trips" className="grid animate-pulse grid-flow-col auto-cols-[82%] gap-4 overflow-hidden sm:auto-cols-[45%] lg:auto-cols-[calc((100%-3rem)/4)]">
        <span className="sr-only">Loading trips…</span>
        {Array.from({ length: count }, (_, index) => <SkeletonCard key={index} />)}
      </div>
    );
  }

  return (
    <div role="status" aria-label="Loading trips" className="animate-pulse">
      <span className="sr-only">Loading trips…</span>
      <div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: count }, (_, index) => <SkeletonCard key={index} />)}
      </div>
    </div>
  );
}
