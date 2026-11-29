import { FiLoader } from "react-icons/fi";

export default function Loader({ label = "Loading…" }) {
  return (
    <span role="status" aria-label={label} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
      <FiLoader className="animate-spin text-[#00796B]" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
