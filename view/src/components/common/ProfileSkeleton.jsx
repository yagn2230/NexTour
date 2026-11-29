export default function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading profile" className="animate-pulse space-y-6">
      <span className="sr-only">Loading profile…</span>
      <div className="h-56 rounded-3xl bg-slate-200" />
      <div className="-mt-16 flex items-end gap-4 px-6">
        <div className="h-24 w-24 rounded-2xl border-4 border-white bg-slate-300" />
        <div className="mb-3 space-y-2">
          <div className="h-5 w-48 rounded bg-slate-200" />
          <div className="h-3 w-32 rounded bg-slate-100" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-20 rounded-2xl bg-white shadow-sm" />)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-40 rounded-2xl bg-white shadow-sm" />)}
      </div>
    </div>
  );
}
