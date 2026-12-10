import { FiUsers } from "react-icons/fi";
import RupeeIcon from "../RupeeIcon";
import { StepHeading } from "./StepBasicInfo";
import { calculateTripCostPerPerson, formatCurrency } from "../../utils/formatters";

const inputClass = "mt-1.5 h-[46px] w-full rounded-xl border border-gray-200 bg-[#f8faf9] px-4 text-sm text-gray-900 outline-none transition-all duration-200 focus:border-[#00796B] focus:ring-4 focus:ring-[#00796B]/10";

export default function StepBudget({ form, update, minMembers = 1 }) {
  const costPerPerson = calculateTripCostPerPerson(form);
  return (
    <section aria-labelledby="budget-title">
      <StepHeading title="Budget and group size" description="Set the estimated trip budget and the number of travelers you can accommodate." />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold text-gray-700">
          Total trip budget
          <span className="relative mt-1.5 block">
            <RupeeIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input id="budget-title" type="number" min="0" step="0.01" required className={`${inputClass} pl-10`} value={form.totalBudget} onChange={(event) => update("totalBudget", event.target.value)} placeholder="0.00" />
          </span>
          <span className="mt-1 block text-xs font-normal text-gray-500">Total estimated budget for the trip.</span>
        </label>
        <label className="text-sm font-semibold text-gray-700">
          Maximum travelers
          <span className="relative mt-1.5 block">
            <FiUsers className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input type="number" min={minMembers} max="100" step="1" required className={`${inputClass} pl-10`} value={form.maxMembers} onChange={(event) => update("maxMembers", event.target.value)} />
          </span>
          <span className="mt-1 block text-xs font-normal text-gray-500">{minMembers > 1 ? `Includes current members; minimum ${minMembers}.` : "You will be included as the organizer."}</span>
        </label>
        <div className="rounded-xl border border-[#00796B]/15 bg-[#f1f8f7] p-4 sm:col-span-2" aria-live="polite">
          <p className="text-sm font-semibold text-gray-700">Cost per person</p>
          <p className="mt-1 text-2xl font-black text-[#006f68]">
            {costPerPerson === null ? "Enter budget and group size" : formatCurrency(costPerPerson)}
          </p>
          <p className="mt-1 text-xs text-gray-500">Calculated automatically: total trip budget ÷ maximum members.</p>
        </div>
      </div>
    </section>
  );
}
