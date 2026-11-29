export default function SkeletonCard({ className = "" }) {
  return (
    <article aria-hidden="true" className={`animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white ${className}`}>
      <div className="h-44 bg-slate-200 sm:h-52" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 rounded bg-slate-200" />
        <div className="h-5 w-4/5 rounded bg-slate-200" />
        <div className="h-3 w-full rounded bg-slate-100" />
        <div className="h-3 w-2/3 rounded bg-slate-100" />
        <div className="mt-4 h-9 rounded-lg bg-slate-100" />
      </div>
    </article>
  );
}
