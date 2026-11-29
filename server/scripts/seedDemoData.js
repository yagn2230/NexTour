require("dotenv").config();

const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/userSchme");
const Trip = require("../models/Trip");
const Destination = require("../models/Destination");
const Review = require("../models/Review");
const BookingPayment = require("../models/BookingPayment");
const ChatConversation = require("../models/ChatConversation");
const ChatMessage = require("../models/ChatMessage");

const SEED_TAG = "[NexTour Demo]";
const ORGANIZER_COUNT = 20;
const TRAVELER_COUNT = 79;
const USER_COUNT = ORGANIZER_COUNT + TRAVELER_COUNT + 1;
const TRIP_COUNT = ORGANIZER_COUNT * 3;
const REVIEW_COUNT = 500;
const ACCEPTED_REQUEST_COUNT = 500;
const REQUESTS_PER_TRIP = 5;
const MAX_MEMBERS = 12;
const DEMO_EMAIL_DOMAIN = "demo.nextour.test";
const DRY_RUN_PASSWORD = "Dry-run-only-password";

const destinations = [
  ["India", "Himachal Pradesh", "Manali", "Solang Valley", "Hadimba Temple"],
  ["India", "Ladakh", "Leh", "Shanti Stupa", "Leh Palace"],
  ["India", "Himachal Pradesh", "Kasol", "Parvati Valley", "Chalal Trail"],
  ["India", "Himachal Pradesh", "Dharamshala", "Namgyal Monastery", "Bhagsu Falls"],
  ["India", "Uttarakhand", "Rishikesh", "Lakshman Jhula", "Neer Garh Waterfall"],
  ["India", "Uttarakhand", "Mussoorie", "Kempty Falls", "Gun Hill"],
  ["India", "Uttarakhand", "Nainital", "Naini Lake", "Snow View Point"],
  ["India", "Uttarakhand", "Auli", "Auli Ropeway", "Gurso Bugyal"],
  ["India", "Rajasthan", "Jaipur", "Amber Fort", "Hawa Mahal"],
  ["India", "Rajasthan", "Udaipur", "City Palace", "Lake Pichola"],
  ["India", "Rajasthan", "Jodhpur", "Mehrangarh Fort", "Jaswant Thada"],
  ["India", "Rajasthan", "Jaisalmer", "Jaisalmer Fort", "Sam Sand Dunes"],
  ["India", "Rajasthan", "Pushkar", "Pushkar Lake", "Brahma Temple"],
  ["India", "Gujarat", "Dhordo", "White Rann", "Kalo Dungar"],
  ["India", "Maharashtra", "Mumbai", "Gateway of India", "Marine Drive"],
  ["India", "Maharashtra", "Pune", "Shaniwar Wada", "Sinhagad Fort"],
  ["India", "Maharashtra", "Lonavala", "Tiger Point", "Karla Caves"],
  ["India", "Maharashtra", "Nashik", "Trimbakeshwar Temple", "Pandavleni Caves"],
  ["India", "Goa", "North Goa", "Baga Beach", "Fort Aguada"],
  ["India", "Goa", "South Goa", "Palolem Beach", "Cabo de Rama Fort"],
  ["India", "Goa", "Panaji", "Fontainhas", "Dona Paula"],
  ["India", "Kerala", "Alappuzha", "Alleppey Backwaters", "Marari Beach"],
  ["India", "Kerala", "Munnar", "Eravikulam National Park", "Tea Museum"],
  ["India", "Kerala", "Wayanad", "Edakkal Caves", "Banasura Sagar Dam"],
  ["India", "Kerala", "Kochi", "Fort Kochi", "Mattancherry Palace"],
  ["India", "Kerala", "Kovalam", "Lighthouse Beach", "Hawa Beach"],
  ["India", "Tamil Nadu", "Ooty", "Ooty Lake", "Doddabetta Peak"],
  ["India", "Tamil Nadu", "Chennai", "Marina Beach", "Kapaleeshwarar Temple"],
  ["India", "Tamil Nadu", "Madurai", "Meenakshi Temple", "Thirumalai Nayakkar Palace"],
  ["India", "Tamil Nadu", "Rameswaram", "Pamban Bridge", "Dhanushkodi"],
  ["India", "Karnataka", "Hampi", "Virupaksha Temple", "Vittala Temple"],
  ["India", "Karnataka", "Bengaluru", "Lalbagh", "Bangalore Palace"],
  ["India", "Karnataka", "Mysuru", "Mysore Palace", "Chamundi Hills"],
  ["India", "Karnataka", "Coorg", "Abbey Falls", "Raja's Seat"],
  ["India", "Telangana", "Hyderabad", "Charminar", "Golconda Fort"],
  ["India", "Andhra Pradesh", "Visakhapatnam", "RK Beach", "Kailasagiri"],
  ["India", "West Bengal", "Kolkata", "Victoria Memorial", "Howrah Bridge"],
  ["India", "West Bengal", "Darjeeling", "Tiger Hill", "Batasia Loop"],
  ["India", "Sikkim", "Gangtok", "Tsomgo Lake", "Rumtek Monastery"],
  ["India", "Meghalaya", "Shillong", "Umiam Lake", "Elephant Falls"],
  ["India", "Assam", "Guwahati", "Kamakhya Temple", "Umananda Island"],
  ["India", "Arunachal Pradesh", "Tawang", "Tawang Monastery", "Sela Pass"],
  ["India", "Uttar Pradesh", "Varanasi", "Dashashwamedh Ghat", "Sarnath"],
  ["India", "Uttar Pradesh", "Agra", "Taj Mahal", "Agra Fort"],
  ["India", "Uttar Pradesh", "Lucknow", "Bara Imambara", "Rumi Darwaza"],
  ["India", "Punjab", "Amritsar", "Golden Temple", "Jallianwala Bagh"],
  ["India", "Chandigarh", "Chandigarh", "Rock Garden", "Sukhna Lake"],
  ["India", "Jammu and Kashmir", "Srinagar", "Dal Lake", "Mughal Gardens"],
  ["India", "Jammu and Kashmir", "Pahalgam", "Betaab Valley", "Aru Valley"],
  ["India", "Andaman and Nicobar Islands", "Port Blair", "Cellular Jail", "Corbyn's Cove"],
  ["Nepal", "Bagmati Province", "Kathmandu", "Pashupatinath Temple", "Boudhanath Stupa"],
  ["Nepal", "Gandaki Province", "Pokhara", "Phewa Lake", "Sarangkot"],
  ["Indonesia", "Bali", "Denpasar", "Sanur Beach", "Bajra Sandhi Monument"],
  ["Indonesia", "Bali", "Ubud", "Sacred Monkey Forest", "Tegallalang Rice Terraces"],
  ["Thailand", "Phuket Province", "Phuket", "Patong Beach", "Big Buddha"],
  ["Thailand", "Bangkok", "Bangkok", "Grand Palace", "Wat Arun"],
  ["Thailand", "Chiang Mai Province", "Chiang Mai", "Doi Suthep", "Old City Temples"],
  ["United Arab Emirates", "Dubai", "Dubai", "Burj Khalifa", "Dubai Creek"],
  ["United Arab Emirates", "Abu Dhabi", "Abu Dhabi", "Sheikh Zayed Grand Mosque", "Louvre Abu Dhabi"],
  ["Switzerland", "Bern", "Interlaken", "Harder Kulm", "Lake Brienz"],
  ["Switzerland", "Zurich", "Zurich", "Lake Zurich", "Old Town"],
  ["Japan", "Tokyo", "Tokyo", "Senso-ji", "Shibuya Crossing"],
  ["Japan", "Kyoto", "Kyoto", "Fushimi Inari Shrine", "Arashiyama Bamboo Grove"],
  ["Japan", "Osaka", "Osaka", "Osaka Castle", "Dotonbori"],
  ["Vietnam", "Hanoi", "Hanoi", "Hoan Kiem Lake", "Temple of Literature"],
  ["Vietnam", "Da Nang", "Da Nang", "Marble Mountains", "My Khe Beach"],
  ["Vietnam", "Ho Chi Minh City", "Ho Chi Minh City", "War Remnants Museum", "Ben Thanh Market"],
  ["Maldives", "Kaafu Atoll", "Male", "Male Fish Market", "Sultan Park"],
  ["Sri Lanka", "Western Province", "Colombo", "Galle Face Green", "Gangaramaya Temple"],
  ["Sri Lanka", "Uva Province", "Ella", "Nine Arch Bridge", "Little Adam's Peak"],
  ["France", "Ile-de-France", "Paris", "Eiffel Tower", "Louvre Museum"],
  ["Italy", "Lazio", "Rome", "Colosseum", "Trevi Fountain"],
  ["Spain", "Catalonia", "Barcelona", "Sagrada Familia", "Park Guell"],
  ["Portugal", "Lisbon District", "Lisbon", "Belem Tower", "Alfama"],
  ["United Kingdom", "England", "London", "Tower of London", "British Museum"],
  ["Turkey", "Istanbul", "Istanbul", "Hagia Sophia", "Grand Bazaar"],
  ["Turkey", "Nevsehir", "Cappadocia", "Goreme Open-Air Museum", "Uchisar Castle"],
  ["Singapore", "Singapore", "Singapore", "Gardens by the Bay", "Marina Bay Sands"],
  ["Malaysia", "Kuala Lumpur", "Kuala Lumpur", "Petronas Towers", "Batu Caves"],
  ["New Zealand", "Otago", "Queenstown", "Lake Wakatipu", "Skyline Queenstown"],
];

const firstNames = [
  "Aarav", "Aditi", "Ananya", "Arjun", "Diya", "Ishaan", "Kabir", "Kavya", "Meera", "Neha",
  "Nikhil", "Priya", "Riya", "Rohan", "Sana", "Siddharth", "Tara", "Vihaan", "Zoya", "Aanya",
];
const lastNames = [
  "Sharma", "Patel", "Reddy", "Nair", "Kapoor", "Iyer", "Mehta", "Singh", "Das", "Khan",
  "Joshi", "Rao", "Bose", "Malhotra", "Pillai", "Verma", "Chopra", "Kulkarni", "Menon", "Gupta",
];
const categories = [
  "Adventure", "Trekking", "Family", "Beach", "Honeymoon",
  "Wildlife", "Solo", "Luxury", "Road Trip", "Camping",
];
const transports = ["Car", "Bus", "Train", "Flight", "Bike", "Other"];
const hotels = ["Budget", "Standard", "Luxury"];
const foods = ["Veg", "Non-Veg", "Both"];
const imageUrls = [
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
];
const reviewOpeners = [
  "The trip was thoughtfully planned",
  "I had a wonderful time",
  "The group made the journey memorable",
  "The itinerary balanced activity and downtime",
  "The local experiences were a highlight",
  "Everything felt welcoming and well organized",
  "The scenery was even better than expected",
  "I would happily travel with this group again",
  "The pace was comfortable and enjoyable",
  "This was a refreshing change of scenery",
];

const objectIdFor = (key) => new mongoose.Types.ObjectId(
  crypto.createHash("sha256").update(`nextour-demo:${key}`).digest("hex").slice(0, 24)
);
const addDays = (date, days) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
const dateBefore = (now, days) => addDays(now, -days);
const dateAfter = (now, days) => addDays(now, days);
const deterministicIndex = (seed, size) => {
  const digest = crypto.createHash("sha256").update(String(seed)).digest();
  return digest.readUInt32BE(0) % size;
};

const buildUsers = (passwordHash, now) => {
  const entries = [{
    id: objectIdFor("user:admin"),
    role: "Admin",
    email: `admin@${DEMO_EMAIL_DOMAIN}`,
    username: "demo_admin",
    index: 0,
    kind: "admin",
  }];
  for (let index = 0; index < ORGANIZER_COUNT; index += 1) {
    entries.push({
      id: objectIdFor(`user:organizer:${index + 1}`),
      role: "User",
      email: `organizer.${String(index + 1).padStart(2, "0")}@${DEMO_EMAIL_DOMAIN}`,
      username: `demo_organizer_${String(index + 1).padStart(2, "0")}`,
      index: index + 1,
      kind: "organizer",
    });
  }
  for (let index = 0; index < TRAVELER_COUNT; index += 1) {
    entries.push({
      id: objectIdFor(`user:traveler:${index + 1}`),
      role: "User",
      email: `traveler.${String(index + 1).padStart(3, "0")}@${DEMO_EMAIL_DOMAIN}`,
      username: `demo_traveler_${String(index + 1).padStart(3, "0")}`,
      index: index + ORGANIZER_COUNT + 1,
      kind: "traveler",
    });
  }

  return entries.map((entry) => {
    const index = entry.index;
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[Math.floor(index / firstNames.length) % lastNames.length];
    const place = destinations[deterministicIndex(`user-location-${index}`, destinations.length)];
    const createdAt = dateBefore(now, 30 + ((index * 17) % 300));
    const organizerNumber = entry.kind === "organizer"
      ? index
      : deterministicIndex(`user-specialization-${index}`, categories.length);
    const specialties = ["high-altitude trekking", "coastal escapes", "heritage walks", "wildlife trips", "small-group road trips"];
    const organizer = entry.kind === "organizer" ? {
      isOrganizer: true,
      status: "Approved",
      experience: `${2 + (organizerNumber % 9)} years organizing small-group journeys across ${place[0]} and nearby regions.`,
      reason: `I enjoy creating safe, welcoming ${specialties[organizerNumber % specialties.length]} for curious travelers.`,
      documents: [{
        name: "Demo identity document (not valid for verification)",
        mimeType: "application/pdf",
        url: "data:application/pdf;base64,JVBERi0xLjQKJUVPRg==",
      }],
      appliedAt: dateBefore(createdAt, 20),
      verifiedAt: dateBefore(createdAt, 10),
    } : { isOrganizer: false, status: "Not Applied" };

    return {
      _id: entry.id,
      fullName: `${firstName} ${lastName}`,
      email: entry.email,
      username: entry.username,
      password: passwordHash,
      phone: `+91${String(9000000000 + index).padStart(10, "0")}`,
      profileImage: `https://i.pravatar.cc/400?img=${(index % 70) + 1}`,
      bio: entry.kind === "organizer"
        ? `Travel organizer specializing in ${specialties[organizerNumber % specialties.length]}. I love sharing local food, scenic routes, and thoughtful itineraries.`
        : entry.kind === "admin"
          ? "NexTour demo administrator account."
          : `Traveler who enjoys discovering local culture, good food, and the outdoors around ${place[2]}.`,
      city: place[2],
      country: place[0],
      location: `${place[2]}, ${place[1]}, ${place[0]}`,
      languages: ["English", index % 2 ? "Hindi" : "Hindi", ...(index % 5 === 0 ? ["Spanish"] : [])],
      travelPreferences: entry.kind === "organizer"
        ? [specialties[organizerNumber % specialties.length], categories[organizerNumber % categories.length]]
        : [categories[index % categories.length], "Local food"],
      role: entry.role,
      isVerified: entry.kind !== "traveler",
      isActive: true,
      isOrganizer: entry.kind === "organizer",
      organizerVerified: entry.kind === "organizer",
      organizerVerificationStatus: entry.kind === "organizer" ? "Approved" : "Not Applied",
      organizer,
      createdTrips: [],
      joinedTrips: [],
      reviews: [],
      notifications: [],
      averageRating: 0,
      totalTripsJoined: 0,
      totalTripsCreated: 0,
      memberSince: createdAt,
      createdAt,
      updatedAt: createdAt,
      _seedKind: entry.kind,
    };
  });
};

const tripDates = (kind, organizerIndex, now) => {
  if (kind === 0) {
    const endDate = dateBefore(now, 45 + organizerIndex * 3);
    return { startDate: dateBefore(endDate, 4), endDate, status: "Completed" };
  }
  if (kind === 1) {
    return { startDate: dateBefore(now, 1), endDate: dateAfter(now, 3), status: "Ongoing" };
  }
  const startDate = dateAfter(now, 30 + organizerIndex * 2);
  return {
    startDate,
    endDate: dateAfter(startDate, 4),
    status: "Open",
  };
};

const activity = (title, description, location, date, category, cost = 0) => ({
  title,
  description,
  location,
  date,
  startTime: "09:00",
  endTime: "12:00",
  estimatedCost: cost,
  category,
  notes: "",
});

const buildItinerary = (startDate, endDate, city, places, category) => {
  const dayCount = Math.round((endDate - startDate) / (24 * 60 * 60 * 1000)) + 1;
  return Array.from({ length: dayCount }, (_, index) => {
    const date = addDays(startDate, index);
    const landmark = places[index % places.length];
    return {
      dayNumber: index + 1,
      date,
      title: index === 0 ? `Arrival in ${city}` : `Explore ${city} · Day ${index + 1}`,
      activities: [
        activity(
          index === 0 ? "Meet the group and check in" : "Morning activity and breakfast",
          index === 0
            ? "Meet your organizer, settle into the accommodation, and review the plan for the trip."
            : `Start the day with a relaxed group activity before visiting ${landmark}.`,
          index === 0 ? `${city} central meeting point` : landmark,
          date,
          category,
          1200
        ),
        activity(
          "Local sightseeing and dinner",
          `Enjoy a guided visit around ${landmark}, try regional food, and share highlights with the group.`,
          landmark,
          date,
          category,
          1800
        ),
      ],
    };
  });
};

const acceptedCountForTrip = (tripKind, approved, organizerIndex) => {
  if (!approved) return 0;
  if (tripKind === 2) return 7;
  return tripKind === 0 || organizerIndex < 10 ? 11 : 10;
};

const makeRequests = (tripIndex, acceptedUsers, acceptedCount, tripKind, approved, now) => {
  const requests = acceptedUsers.slice(0, acceptedCount).map((user, index) => ({
    _id: objectIdFor(`request:${tripIndex}:accepted:${index}`),
    user: user._id,
    message: [
      "I would love to join and can meet the group at the listed point.",
      "This itinerary looks great. I have travelled in the region before.",
      "I am interested in the local food and outdoor activities.",
      "I can confirm my dates and follow the group travel plan.",
    ][(tripIndex + index) % 4],
    status: "Accepted",
    requestedAt: dateBefore(now, 25 + ((tripIndex + index) % 50)),
    respondedAt: dateBefore(now, 20 + ((tripIndex + index) % 40)),
  }));
  if (!approved) return requests;

  const extras = [];
  const used = new Set(acceptedUsers.slice(0, acceptedCount).map((user) => user._id.toString()));
  let candidate = (tripIndex * 7 + acceptedCount + 3) % TRAVELER_COUNT;
  while (extras.length < REQUESTS_PER_TRIP) {
    const user = { _id: objectIdFor(`user:traveler:${candidate + 1}`), index: candidate };
    if (!used.has(user._id.toString())) {
      used.add(user._id.toString());
      extras.push(user);
    }
    candidate = (candidate + 1) % TRAVELER_COUNT;
  }

  const statuses = tripKind === 2
    ? ["Pending", "Pending", "Pending", "Pending", "Cancelled"]
    : ["Declined", "Declined", "Cancelled", "Cancelled", "Cancelled"];
  return requests.concat(extras.map((user, index) => {
    const status = statuses[index];
    return {
      _id: objectIdFor(`request:${tripIndex}:other:${index}`),
      user: user._id,
      message: [
        "I am interested and would appreciate more details about the itinerary.",
        "The dates work for me; please let me know about the group plan.",
        "I was interested in joining but my schedule changed.",
        "I cannot make these dates after all. Thank you for considering me.",
        "I would like to hear more about the accommodation and transport.",
      ][(tripIndex + index) % 5],
      status,
      requestedAt: dateBefore(now, 5 + ((tripIndex + index) % 30)),
      respondedAt: status === "Pending" ? null : dateBefore(now, 2 + ((tripIndex + index) % 12)),
    };
  }));
};

const buildTrips = (users, now) => {
  const organizers = users.filter((user) => user._seedKind === "organizer");
  const travelers = users.filter((user) => user._seedKind === "traveler");
  const trips = [];
  let acceptedRequestTotal = 0;

  for (let organizerIndex = 0; organizerIndex < ORGANIZER_COUNT; organizerIndex += 1) {
    for (let kind = 0; kind < 3; kind += 1) {
      const tripOrdinal = organizerIndex * 3 + kind;
      const approved = kind !== 2 || organizerIndex % 2 === 1;
      const dates = tripDates(kind, organizerIndex, now);
      const destination = destinations[(tripOrdinal * 7) % destinations.length];
      const acceptedCount = acceptedCountForTrip(kind, approved, organizerIndex);
      const acceptedUsers = [];
      for (let memberIndex = 0; memberIndex < acceptedCount; memberIndex += 1) {
        acceptedUsers.push(travelers[(acceptedRequestTotal + memberIndex * 7) % travelers.length]);
      }
      acceptedRequestTotal += acceptedCount;
      const memberDocs = [
        { user: organizers[organizerIndex]._id, role: "Organizer", joinedAt: dates.startDate },
        ...acceptedUsers.map((user, index) => ({
          user: user._id,
          role: "TripMate",
          joinedAt: dateBefore(now, 10 + ((tripOrdinal + index) % 40)),
        })),
      ];
      const imageUrl = imageUrls[tripOrdinal % imageUrls.length];
      const createdAt = dateBefore(dates.startDate, 45);
      const totalBudget = 120000 + ((tripOrdinal * 7919) % 120000);
      const pricePerPerson = Math.max(5000, Math.round(totalBudget / memberDocs.length / 100) * 100);
      const category = categories[tripOrdinal % categories.length];
      const experienceLevel = ["Easy", "Moderate", "Challenging"][tripOrdinal % 3];
      const trip = {
        _id: objectIdFor(`trip:${tripOrdinal}`),
        title: `${SEED_TAG} ${destination[2]} ${category} Getaway ${String(tripOrdinal + 1).padStart(2, "0")}`,
        description: `A small-group ${category.toLowerCase()} journey through ${destination[2]}, ${destination[1]}, ${destination[0]}. Discover ${destination[3]} and ${destination[4]} with a locally minded organizer and a balanced day-by-day plan.`,
        destination: destination[2],
        country: destination[0],
        state: destination[1],
        city: destination[2],
        famousPlaces: destination.slice(3),
        category,
        coverImage: { url: imageUrl, alt: `${category} trip in ${destination[2]}` },
        images: [
          { url: imageUrl, alt: `${destination[2]} landscape` },
          { url: imageUrls[(tripOrdinal + 1) % imageUrls.length], alt: `Travel experience in ${destination[2]}` },
        ],
        startDate: dates.startDate,
        endDate: dates.endDate,
        totalBudget,
        pricePerPerson,
        currentMembers: memberDocs.length,
        maxMembers: MAX_MEMBERS,
        organizer: organizers[organizerIndex]._id,
        members: memberDocs,
        joinRequests: makeRequests(
          tripOrdinal,
          acceptedUsers,
          acceptedCount,
          kind,
          approved,
          now
        ),
        itinerary: buildItinerary(dates.startDate, dates.endDate, destination[2], destination.slice(3), category),
        transportation: transports[tripOrdinal % transports.length],
        hotelPreference: hotels[tripOrdinal % hotels.length],
        foodPreference: foods[tripOrdinal % foods.length],
        activityPreference: `${experienceLevel} pace; meetup at ${destination[2]} central meeting point.`,
        approvalStatus: approved ? "Approved" : "Pending",
        status: dates.status,
        isPublic: true,
        isFeatured: tripOrdinal % 10 === 0,
        createdAt,
        updatedAt: createdAt,
        _seedMeta: { organizer: organizers[organizerIndex], acceptedUsers, acceptedCount, kind, approved, tripOrdinal },
      };
      trips.push(trip);
    }
  }

  if (acceptedRequestTotal !== ACCEPTED_REQUEST_COUNT) {
    throw new Error(`Seed data produced ${acceptedRequestTotal} accepted requests; expected ${ACCEPTED_REQUEST_COUNT}.`);
  }
  return trips;
};

const buildReviews = (trips, now) => {
  const reviews = [];
  const ratingsByUser = new Map();
  for (const trip of trips.filter((entry) => entry._seedMeta.kind === 0)) {
    const participants = trip.members.map((member) => member.user);
    const pairs = [];
    for (const reviewer of participants) {
      for (const user of participants) {
        if (reviewer.toString() !== user.toString()) pairs.push({ reviewer, user });
      }
    }
    pairs.sort((left, right) => objectIdFor(
      `${trip._id}:${left.reviewer}:${left.user}`
    ).toString().localeCompare(objectIdFor(`${trip._id}:${right.reviewer}:${right.user}`).toString()));

    for (const pair of pairs.slice(0, 25)) {
      const ordinal = reviews.length;
      const rating = 3 + (ordinal % 3);
      const comment = `${reviewOpeners[ordinal % reviewOpeners.length]} in ${trip.city}. ${trip.category} activities were enjoyable, the group was friendly, and the daily plan was easy to follow. Review ${String(ordinal + 1).padStart(3, "0")}.`;
      const createdAt = addDays(trip.endDate, 1 + (ordinal % 20));
      if (createdAt > now) throw new Error("Generated review date is in the future.");
      const review = {
        _id: objectIdFor(`review:${trip._id}:${pair.reviewer}:${pair.user}`),
        reviewer: pair.reviewer,
        user: pair.user,
        trip: trip._id,
        rating,
        comment,
        createdAt,
        updatedAt: createdAt,
      };
      reviews.push(review);
      const userKey = pair.user.toString();
      const stats = ratingsByUser.get(userKey) || { total: 0, count: 0, reviewIds: [] };
      stats.total += rating;
      stats.count += 1;
      stats.reviewIds.push(review._id);
      ratingsByUser.set(userKey, stats);
      if (reviews.length === REVIEW_COUNT) break;
    }
    if (reviews.length === REVIEW_COUNT) break;
  }
  if (reviews.length !== REVIEW_COUNT) {
    throw new Error(`Seed data produced ${reviews.length} reviews; expected ${REVIEW_COUNT}.`);
  }
  return { reviews, ratingsByUser };
};

const buildPaymentAndChatRecords = (trips, now) => {
  const payments = [];
  const conversations = [];
  const paidTransaction = (travelerId, amount, paidAt) => [{
    status: "Paid",
    amount,
    actor: travelerId,
    createdAt: paidAt,
    note: "Demo cash payment recorded for seeded sample data.",
  }];

  for (const trip of trips) {
    for (const request of trip.joinRequests.filter((entry) => entry.status === "Accepted")) {
      const isFuture = trip._seedMeta.kind === 2;
      const paid = !isFuture;
      const traveler = request.user;
      const paymentId = objectIdFor(`payment:${trip._id}:${traveler}`);
      const conversationId = objectIdFor(`conversation:${trip._id}:${traveler}`);
      const paidAt = paid
        ? new Date(Math.min(now.getTime(), trip.endDate.getTime()))
        : null;
      payments.push({
        _id: paymentId,
        trip: trip._id,
        organizer: trip.organizer,
        traveler,
        joinRequest: request._id,
        paymentMethod: "Cash",
        paymentStatus: paid ? "Paid" : "Cash Payment Pending",
        bookingStatus: paid ? "Confirmed" : "Accepted",
        attendanceStatus: "Unmarked",
        amount: trip.pricePerPerson,
        paidAt,
        transactionHistory: paid
          ? paidTransaction(traveler, trip.pricePerPerson, paidAt)
          : [{
            status: "Cash Payment Pending",
            amount: trip.pricePerPerson,
            actor: traveler,
            createdAt: request.respondedAt,
            note: "Demo booking accepted; cash payment awaits organizer confirmation.",
          }],
        createdAt: request.requestedAt,
        updatedAt: request.respondedAt,
      });
      conversations.push({
        _id: conversationId,
        trip: trip._id,
        organizer: trip.organizer,
        traveler,
        joinRequest: request._id,
        status: "Active",
        createdAt: request.respondedAt,
        updatedAt: request.respondedAt,
      });
    }
  }
  return { payments, conversations };
};

const buildNotifications = (users, trips) => {
  const tripByOrganizer = new Map();
  for (const trip of trips) {
    const key = trip.organizer.toString();
    if (!tripByOrganizer.has(key)) tripByOrganizer.set(key, []);
    tripByOrganizer.get(key).push(trip);
  }
  const userTrips = new Map();
  for (const trip of trips) {
    for (const member of trip.members) {
      const key = member.user.toString();
      if (!userTrips.has(key)) userTrips.set(key, trip);
    }
  }

  return users.map((user) => {
    const kind = user._seedKind;
    const relatedTrip = kind === "organizer"
      ? tripByOrganizer.get(user._id.toString())[0]
      : userTrips.get(user._id.toString());
    const notifications = [];
    if (kind === "organizer") {
      notifications.push({
        type: "organizer-approved",
        title: "Organizer account approved",
        detail: "Your demo organizer profile is approved and ready to host trips.",
        relatedTrip: relatedTrip._id,
        createdAt: relatedTrip.createdAt,
      });
      notifications.push({
        type: "trip-approved",
        title: "Trip approved",
        detail: `${relatedTrip.title} is approved and visible to travelers.`,
        relatedTrip: relatedTrip._id,
        createdAt: relatedTrip.createdAt,
      });
    } else if (relatedTrip) {
      notifications.push({
        type: "trip-request-accepted",
        title: "Trip request accepted",
        detail: `Your sample request to join ${relatedTrip.title} was accepted.`,
        relatedTrip: relatedTrip._id,
        createdAt: relatedTrip.createdAt,
      });
      notifications.push({
        type: "new-traveler-joined",
        title: "New traveler joined",
        detail: `A traveler joined the sample trip ${relatedTrip.title}.`,
        relatedTrip: relatedTrip._id,
        createdAt: relatedTrip.createdAt,
      });
    }
    return { ...user, notifications };
  });
};

const upsertDocuments = async (Model, documents) => {
  if (documents.length === 0) return;
  await Model.bulkWrite(documents.map((document) => ({
    replaceOne: {
      filter: { _id: document._id },
      replacement: document,
      upsert: true,
    },
  })), { ordered: true });
};

const validateSeedDocuments = async ({ users, trips, reviews, payments, conversations }) => {
  for (const user of users) await new User(user).validate();
  for (const trip of trips) await new Trip(trip).validate();
  for (const review of reviews) await new Review(review).validate();
  for (const payment of payments) await new BookingPayment(payment).validate();
  for (const conversation of conversations) await new ChatConversation(conversation).validate();
  for (const [country, state, city, ...famousPlaces] of destinations) {
    await new Destination({ country, state, city, famousPlaces }).validate();
  }
};

const upsertDestinations = async () => {
  const operations = destinations.map(([country, state, city, ...famousPlaces]) => ({
    updateOne: {
      filter: { country, state, city },
      update: { $addToSet: { famousPlaces: { $each: famousPlaces } } },
      upsert: true,
    },
  }));
  await Destination.bulkWrite(operations, { ordered: true });
};

const assertReservedIdsAreOurs = async (users, trips) => {
  const existingUsers = await User.find({
    _id: { $in: users.map((user) => user._id) },
  }).select("_id email");
  for (const existing of existingUsers) {
    const expected = users.find((user) => user._id.equals(existing._id));
    if (!expected || expected.email !== existing.email) {
      throw new Error(`Refusing to overwrite an unrelated user with reserved demo ID ${existing._id}.`);
    }
  }

  const existingTrips = await Trip.find({
    _id: { $in: trips.map((trip) => trip._id) },
  }).select("_id title");
  for (const existing of existingTrips) {
    const expected = trips.find((trip) => trip._id.equals(existing._id));
    if (!expected || !existing.title.startsWith(SEED_TAG)) {
      throw new Error(`Refusing to overwrite an unrelated trip with reserved demo ID ${existing._id}.`);
    }
  }

  const reservedEmails = users.map((user) => user.email);
  const emailOwner = await User.findOne({
    email: { $in: reservedEmails },
    _id: { $nin: users.map((user) => user._id) },
  }).select("email");
  if (emailOwner) {
    throw new Error(`Refusing to overwrite an unrelated account using reserved demo email ${emailOwner.email}.`);
  }
};

const resetSeedTrips = async (trips, reviews) => {
  const tripIds = trips.map((trip) => trip._id);
  const reviewIds = reviews.map((review) => review._id);
  const conversationIds = trips.flatMap((trip) => trip.joinRequests
    .filter((request) => request.status === "Accepted")
    .map((request) => objectIdFor(`conversation:${trip._id}:${request.user}`)));
  await Promise.all([
    Review.deleteMany({ trip: { $in: tripIds } }),
    BookingPayment.deleteMany({ trip: { $in: tripIds } }),
    ChatMessage.deleteMany({ conversation: { $in: conversationIds } }),
    ChatConversation.deleteMany({ trip: { $in: tripIds } }),
    Trip.deleteMany({ _id: { $in: tripIds } }),
    User.updateMany(
      {},
      {
        $pull: {
          wishlist: { $in: tripIds },
          joinedTrips: { $in: tripIds },
          createdTrips: { $in: tripIds },
          reviews: { $in: reviewIds },
        },
      }
    ),
  ]);
};

const createDemoData = async ({ dryRun, resetDemo }) => {
  const now = new Date();
  const password = process.env.DEMO_SEED_PASSWORD
    || (dryRun ? DRY_RUN_PASSWORD : "");
  if (!password || password.length < 12) {
    throw new Error("Set DEMO_SEED_PASSWORD to a password of at least 12 characters.");
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const baseUsers = buildUsers(passwordHash, now);
  let trips = buildTrips(baseUsers, now);
  const { reviews, ratingsByUser } = buildReviews(trips, now);
  const { payments, conversations } = buildPaymentAndChatRecords(trips, now);
  const usersWithRelations = baseUsers.map((user) => {
    const ownedTrips = trips.filter((trip) => trip.organizer.equals(user._id));
    const joinedTrips = trips.filter((trip) => trip.members.some((member) => member.user.equals(user._id)));
    const rating = ratingsByUser.get(user._id.toString());
    return {
      ...user,
      createdTrips: ownedTrips.map((trip) => trip._id),
      joinedTrips: joinedTrips.filter((trip) => !trip.organizer.equals(user._id)).map((trip) => trip._id),
      reviews: rating?.reviewIds || [],
      averageRating: rating ? Number((rating.total / rating.count).toFixed(2)) : 0,
      totalTripsCreated: ownedTrips.length,
      totalTripsJoined: joinedTrips.filter((trip) => !trip.organizer.equals(user._id)).length,
    };
  });
  const users = buildNotifications(usersWithRelations, trips);

  await validateSeedDocuments({ users, trips, reviews, payments, conversations });

  if (dryRun) {
    console.log(JSON.stringify({
      mode: "dry-run",
      users: users.length,
      organizers: users.filter((user) => user._seedKind === "organizer").length,
      travelers: users.filter((user) => user._seedKind === "traveler").length,
      destinations: destinations.length,
      trips: trips.length,
      acceptedRequests: payments.length,
      otherRequests: trips.reduce((count, trip) => count + trip.joinRequests.length, 0) - payments.length,
      payments: payments.length,
      reviews: reviews.length,
      notifications: users.reduce((count, user) => count + user.notifications.length, 0),
      valid: true,
    }, null, 2));
    return;
  }

  await assertReservedIdsAreOurs(users, trips);
  if (resetDemo) await resetSeedTrips(trips, reviews);
  await upsertDestinations();
  await upsertDocuments(User, users.map(({ _seedKind, ...user }) => user));

  const savedTrips = [];
  for (const { _seedMeta, ...trip } of trips) {
    const existing = await Trip.findById(trip._id);
    const document = existing || new Trip({ _id: trip._id });
    document.set(trip);
    await document.save({ timestamps: false });
    savedTrips.push(document);
  }
  trips = savedTrips;

  const seededTripIds = trips.map((trip) => trip._id);
  const paymentsForSavedTrips = payments.map((payment) => ({
    ...payment,
    trip: trips.find((trip) => trip._id.equals(payment.trip))._id,
  }));
  const reviewsForSavedTrips = reviews.map((review) => ({
    ...review,
    trip: trips.find((trip) => trip._id.equals(review.trip))._id,
  }));
  await upsertDocuments(BookingPayment, paymentsForSavedTrips);
  await upsertDocuments(ChatConversation, conversations);
  await upsertDocuments(Review, reviewsForSavedTrips);

  console.log(JSON.stringify({
    mode: resetDemo ? "reset-and-seed" : "seed",
    users: users.length,
    organizers: users.filter((user) => user._seedKind === "organizer").length,
    travelers: users.filter((user) => user._seedKind === "traveler").length,
    destinations: destinations.length,
    trips: trips.length,
    pendingApprovalTrips: trips.filter((trip) => trip.approvalStatus === "Pending").length,
    acceptedRequests: payments.length,
    otherRequests: trips.reduce((count, trip) => count + trip.joinRequests.length, 0) - payments.length,
    payments: paymentsForSavedTrips.length,
    reviews: reviewsForSavedTrips.length,
    notifications: users.reduce((count, user) => count + user.notifications.length, 0),
    demoAccountEmails: users.map((user) => user.email),
    demoPasswordEnvironmentVariable: "DEMO_SEED_PASSWORD",
    databaseChanged: true,
    seededTripIds: seededTripIds.length,
  }, null, 2));
};

const main = async () => {
  const args = new Set(process.argv.slice(2));
  const allowedArgs = new Set(["--dry-run", "--reset-demo", "--allow-production"]);
  for (const arg of args) {
    if (!allowedArgs.has(arg)) throw new Error(`Unknown option: ${arg}`);
  }
  const dryRun = args.has("--dry-run");
  if (!dryRun && process.env.NODE_ENV === "production" && !args.has("--allow-production")) {
    throw new Error("Refusing to seed with NODE_ENV=production; pass --allow-production only if this is intentional.");
  }
  if (!dryRun && !process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI must be configured to seed demo data.");
  }

  try {
    if (!dryRun) {
      await mongoose.connect(process.env.MONGODB_URI);
      await Promise.all([
        User.init(),
        Trip.init(),
        Destination.init(),
        Review.init(),
        BookingPayment.init(),
        ChatConversation.init(),
        ChatMessage.init(),
      ]);
    }
    await createDemoData({ dryRun, resetDemo: args.has("--reset-demo") });
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
};

if (require.main === module) {
  main().catch((error) => {
    console.error("Demo data seeding failed:", error.message);
    process.exitCode = 1;
  });
}

module.exports = {
  createDemoData,
  destinations,
};
