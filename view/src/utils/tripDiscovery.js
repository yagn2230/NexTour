export const getTripDestination = (trip) =>
  trip.country || trip.city || trip.destination || "";

export const getPopularTripDestinations = (trips, limit = 12) => {
  const destinations = new Map();

  for (const trip of trips) {
    const destination = getTripDestination(trip).trim();
    if (!destination) continue;

    const key = destination.toLowerCase();
    const current = destinations.get(key) || { destination, tripCount: 0 };
    current.tripCount += 1;
    destinations.set(key, current);
  }

  return [...destinations.values()]
    .sort(
      (first, second) =>
        second.tripCount - first.tripCount ||
        first.destination.localeCompare(second.destination),
    )
    .slice(0, limit);
};
