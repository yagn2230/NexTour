import { useEffect, useState } from "react";
import { FiCalendar, FiEdit2, FiMapPin, FiUsers, FiX } from "react-icons/fi";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { tripService } from "../../services/tripService";
import { API_BASE_URL } from "../../utils/api";
import { getTripFromResponse, getTripImage, getTripLocation, getTripOrganizer, getTripStatus, getTripValue } from "../../utils/adminTrips";
import DashboardSkeleton from "../common/DashboardSkeleton";
import SafeImage from "../common/SafeImage";
import TripItinerary from "../admin/trips/TripItinerary";

const resolveImage = (image) => {
  if (!image) return "";
  if (/^(https?:|data:|blob:)/i.test(image)) return image;
  return `${API_BASE_URL}${image.startsWith("/") ? image : `/${image}`}`;
};

export default function OrganizerTripDetailsModal({ trip, onClose, onEdit }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [itinerary, setItinerary] = useState([]);
  const [itineraryLoading, setItineraryLoading] = useState(true);
  const [itineraryError, setItineraryError] = useState("");

  useEffect(() => {
    let active = true;
    const loadTrip = async () => {
      setLoading(true);
      setError("");
      setItinerary([]);
      setItineraryLoading(true);
      setItineraryError("");
      try {
        const tripId = trip._id || trip.id;
        const response = await tripService.getEditableTripById(tripId);
        const fullTrip = getTripFromResponse(response);
        if (!fullTrip || typeof fullTrip !== "object" || Array.isArray(fullTrip)) {
          throw new Error("The server returned incomplete trip details.");
        }
        if (active) setDetails(fullTrip);
        try {
          const itineraryResponse = await tripService.getItinerary(tripId);
          const days = itineraryResponse.itinerary || itineraryResponse.data?.itinerary;
          if (!Array.isArray(days)) throw new Error("The server returned an invalid itinerary.");
          if (active) setItinerary(days);
        } catch (itineraryLoadError) {
          if (!active) return;
          if (Array.isArray(fullTrip.itinerary) && fullTrip.itinerary.length > 0) {
            setItinerary(fullTrip.itinerary);
          } else {
            setItineraryError(itineraryLoadError.message || "Unable to load the trip itinerary.");
          }
        }
      } catch (loadError) {
        if (active) setError(loadError.message || "Unable to load trip details.");
      } finally {
        if (active) {
          setLoading(false);
          setItineraryLoading(false);
        }
      }
    };
    loadTrip();
    return () => { active = false; };
  }, [trip, reloadKey]);

  const tripImage = details ? resolveImage(getTripImage(details)) : "";

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <article
        className="mx-auto my-4 max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="organizer-trip-details-title"
      >
        <div className="relative h-56 bg-gray-100 sm:h-72">
          {tripImage && <SafeImage src={tripImage} alt="" className="h-full w-full object-cover" />}
          <button type="button" onClick={onClose} className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow" aria-label="Close trip details"><FiX /></button>
          {details && <span className="absolute bottom-4 left-5 rounded-full bg-white px-3 py-1 text-xs font-bold capitalize text-gray-700">{getTripStatus(details)}</span>}
        </div>
        {loading ? (
          <div className="p-6"><DashboardSkeleton cards={2} rows={3} /></div>
        ) : error ? (
          <div className="p-6">
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Close</button>
              <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="rounded-lg bg-teal-800 px-3 py-2 text-sm font-bold text-white hover:bg-teal-900">Try again</button>
            </div>
          </div>
        ) : details ? (
          <div className="space-y-6 p-5 sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">{getTripValue(details, ["category", "type"], "Trip")}</p>
              <h2 id="organizer-trip-details-title" className="mt-1 text-3xl font-black text-gray-900">{getTripValue(details, ["title", "name"], "Untitled trip")}</h2>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500"><FiMapPin />{getTripLocation(details)}</p>
            </div>
            <div className="grid gap-4 border-y border-gray-100 py-5 sm:grid-cols-2 lg:grid-cols-4">
              <Detail icon={<FiUsers />} label="Organizer" value={getTripOrganizer(details)} />
              <Detail icon={<FiUsers />} label="Budget" value={formatCurrency(Number(getTripValue(details, ["totalBudget", "budget", "price", "cost"], 0)))} />
              <Detail icon={<FiCalendar />} label="Dates" value={`${formatDate(getTripValue(details, ["startDate", "start"]))} - ${formatDate(getTripValue(details, ["endDate", "end"]))}`} />
              <Detail label="Seats" value={getTripValue(details, ["maxMembers", "totalSeats", "maxParticipants", "seats"], "Not specified")} />
            </div>
            <section>
              <h3 className="font-bold text-gray-900">Description</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">{getTripValue(details, ["description", "overview"], "No description provided.")}</p>
            </section>
            {Array.isArray(details.famousPlaces) && details.famousPlaces.length > 0 && (
              <section>
                <h3 className="font-bold text-gray-900">Selected famous places</h3>
                <ul className="mt-3 flex flex-wrap gap-2">{details.famousPlaces.map((place) => <li key={place} className="rounded-full bg-[#f1f8f7] px-3 py-1.5 text-xs font-semibold text-[#006f68]">{place}</li>)}</ul>
              </section>
            )}
            {itineraryLoading ? (
              <section>
                <h3 className="font-bold text-gray-900">Itinerary</h3>
                <p role="status" className="mt-2 text-sm text-gray-500">Loading itinerary…</p>
              </section>
            ) : itineraryError ? (
              <section>
                <h3 className="font-bold text-gray-900">Itinerary</h3>
                <p role="alert" className="mt-2 text-sm text-red-700">{itineraryError}</p>
                <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="mt-2 text-sm font-bold text-teal-800 underline">Try again</button>
              </section>
            ) : (
              <TripItinerary days={itinerary} />
            )}
            <div className="flex justify-end border-t border-gray-100 pt-5">
              <button type="button" onClick={() => onEdit(details)} className="inline-flex items-center gap-2 rounded-xl bg-[#006f68] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#005c56]"><FiEdit2 />Edit trip</button>
            </div>
          </div>
        ) : null}
      </article>
    </div>
  );
}

function Detail({ icon, label, value }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">{icon}{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}
