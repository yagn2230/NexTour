export default function DashboardSkeleton({ cards = 4, rows = 4, showHeader = true }) {
  return (
    <div role="status" aria-label="Loading dashboard" className="animate-pulse space-y-6">
      <span className="sr-only">Loading dashboard…</span>
      {showHeader && (
        <div className="space-y-3">
          <div className="h-3 w-28 rounded bg-slate-200" />
          <div className="h-8 w-64 max-w-full rounded bg-slate-200" />
          <div className="h-4 w-96 max-w-full rounded bg-slate-100" />
        </div>
      )}
      {cards > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: cards }, (_, index) => <div key={index} className="h-24 rounded-2xl border border-slate-200 bg-white" />)}
        </div>
      )}
      {rows > 0 && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-5 h-5 w-48 rounded bg-slate-200" />
          {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="flex items-center gap-4 border-b border-slate-100 py-3 last:border-0">
              <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/3 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
              </div>
              <div className="h-8 w-20 rounded-lg bg-slate-100" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
