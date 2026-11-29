export default function DestinationSkeleton({ count = 5, variant = "chips" }) {
  if (variant === "list") {
    return (
      <div role="status" aria-label="Loading destinations" className="animate-pulse space-y-2">
        <span className="sr-only">Loading destinations…</span>
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="h-10 rounded-xl bg-slate-100" />
        ))}
      </div>
    );
  }

  if (variant === "feature") {
    return (
      <div role="status" aria-label="Loading featured destinations" className="grid animate-pulse items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <span className="sr-only">Loading featured destinations…</span>
        <div className="h-[430px] rounded-2xl bg-slate-200 sm:h-[540px]" />
        <div className="space-y-4">
          <div className="h-4 w-1/3 rounded bg-slate-200" />
          <div className="h-9 w-5/6 rounded bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-2/3 rounded bg-slate-100" />
          <div className="h-12 w-48 rounded-full bg-slate-200" />
        </div>
      </div>
    );
  }

  if (variant === "gallery") {
    return (
      <div role="status" aria-label="Loading trip photos" className="grid h-[440px] animate-pulse grid-cols-3 grid-rows-3 gap-2.5 sm:h-[560px] sm:gap-3">
        <span className="sr-only">Loading trip photos…</span>
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className={`rounded-xl bg-slate-200 ${index === 0 ? "row-span-2" : index === 3 ? "row-span-2" : index === 5 ? "row-span-2" : ""}`}
          />
        ))}
      </div>
    );
  }

  return (
    <div role="status" aria-label="Loading destinations" className="flex flex-wrap gap-2">
      <span className="sr-only">Loading destinations…</span>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} aria-hidden="true" className={`h-8 animate-pulse rounded-full bg-slate-200 ${index % 2 ? "w-24" : "w-32"}`} />
      ))}
    </div>
  );
}
