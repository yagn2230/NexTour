const mongoose = require("mongoose");
const BookingPayment = require("../models/BookingPayment");
const NoShowAppeal = require("../models/NoShowAppeal");
const ChatConversation = require("../models/ChatConversation");
const Trip = require("../models/Trip");
const User = require("../models/userSchme");
const { asyncHandler } = require("../middleware/errorMiddleware");
const withTransaction = require("../services/withTransaction");
const { buildRevenueAnalytics } = require("../utils/revenueAnalytics");

const paymentPopulate = [
  { path: "trip", select: "title destination city state country startDate endDate coverImage status" },
  { path: "organizer", select: "fullName username email profileImage" },
  { path: "traveler", select: "fullName username email phone profileImage noShowCount noShowRestrictedUntil" },
];

const addNotification = (userId, notification, session) => User.updateOne(
  { _id: userId },
  {
    $push: {
      notifications: {
        $each: [notification],
        $sort: { createdAt: -1 },
        $slice: 100,
      },
    },
  },
  { session }
);

const getOrganizerPayments = asyncHandler(async (req, res) => {
  const isAdmin = req.authUser?.role === "Admin";
  const filter = isAdmin ? {} : { organizer: req.authUser.id };
  const validStatuses = ["Pending", "Cash Payment Pending", "Paid", "Failed", "Refund Pending", "Refunded", "Not Required", "Cancelled"];
  if (req.query.status && !validStatuses.includes(req.query.status)) {
    return res.status(400).json({ success: false, message: "Invalid payment status filter." });
  }
  if (req.query.status) {
    filter.paymentStatus = req.query.status;
  }
  const [bookings, totals] = await Promise.all([
    BookingPayment.find(filter)
      .populate(paymentPopulate)
      .sort({ updatedAt: -1 })
      .lean(),
    BookingPayment.aggregate([
      { $match: isAdmin ? {} : { organizer: new mongoose.Types.ObjectId(req.authUser.id) } },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          pendingPayments: {
            $sum: { $cond: [{ $in: ["$paymentStatus", ["Pending", "Cash Payment Pending"]] }, 1, 0] },
          },
          paidPayments: { $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, 1, 0] } },
          paidRevenue: {
            $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$amount", 0] },
          },
        },
      },
    ]),
  ]);
  res.json({
    success: true,
    count: bookings.length,
    data: bookings,
    stats: totals[0] || { totalBookings: 0, pendingPayments: 0, paidPayments: 0, paidRevenue: 0 },
  });
});

const getOrganizerPaymentAnalytics = asyncHandler(async (req, res) => {
  const period = req.query.period || "monthly";
  if (!["daily", "weekly", "monthly", "yearly"].includes(period)) {
    return res.status(400).json({ success: false, message: "Invalid revenue analytics period." });
  }
  const filter = req.authUser?.role === "Admin" ? {} : { organizer: req.authUser.id };
  const bookings = await BookingPayment.find(filter)
    .select("trip paymentStatus amount paidAt createdAt")
    .populate("trip", "title")
    .sort({ paidAt: 1 })
    .lean();
  res.json({ success: true, data: buildRevenueAnalytics(bookings, period) });
});

const getOrganizerPayment = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  if (!mongoose.isObjectIdOrHexString(bookingId)) {
    return res.status(400).json({ success: false, message: "Invalid booking ID." });
  }
  const filter = { _id: bookingId };
  if (req.authUser?.role !== "Admin") filter.organizer = req.authUser.id;
  const booking = await BookingPayment.findOne(filter).populate(paymentPopulate).lean();
  if (!booking) return res.status(404).json({ success: false, message: "Booking not found." });
  res.json({ success: true, data: booking });
});

const markCashPaymentPaid = asyncHandler(async (req, res) => {
  if (req.authUser?.role === "Admin") {
    return res.status(403).json({ success: false, message: "Only the trip organizer can confirm cash received." });
  }
  const { bookingId } = req.params;
  if (!mongoose.isObjectIdOrHexString(bookingId)) {
    return res.status(400).json({ success: false, message: "Invalid booking ID." });
  }
  const now = new Date();
  const booking = await withTransaction(async (session) => {
    const pending = await BookingPayment.findOne({
      _id: bookingId,
      organizer: req.authUser.id,
      paymentMethod: "Cash",
      bookingStatus: "Accepted",
      paymentStatus: { $in: ["Pending", "Cash Payment Pending"] },
    }).session(session);
    if (!pending) return null;
    pending.paymentStatus = "Paid";
    pending.bookingStatus = "Confirmed";
    pending.paidAt = now;
    pending.transactionHistory.push({
      status: "Paid",
      amount: pending.amount,
      actor: req.authUser.id,
      createdAt: now,
      note: "Organizer confirmed receipt of cash payment.",
    });
    await pending.save({ session });
    const trip = await Trip.findById(pending.trip).select("title").session(session);
    await addNotification(pending.traveler, {
      type: "cash-payment-confirmed",
      title: "Cash payment confirmed",
      detail: `The organizer confirmed your cash payment for ${trip?.title || "the trip"}.`,
      relatedTrip: pending.trip,
    }, session);
    return pending;
  });
  if (!booking) {
    return res.status(409).json({
      success: false,
      message: "This is not a pending cash booking owned by you.",
    });
  }
  res.json({ success: true, message: "Cash payment confirmed.", data: booking });
});

const cancelPendingBooking = asyncHandler(async (req, res) => {
  if (req.authUser?.role === "Admin") {
    return res.status(403).json({ success: false, message: "Only the trip organizer can cancel a pending booking." });
  }
  const { bookingId } = req.params;
  if (!mongoose.isObjectIdOrHexString(bookingId)) {
    return res.status(400).json({ success: false, message: "Invalid booking ID." });
  }
  const now = new Date();
  const result = await withTransaction(async (session) => {
    const booking = await BookingPayment.findOne({
      _id: bookingId,
      organizer: req.authUser.id,
      bookingStatus: "Accepted",
      paymentStatus: { $in: ["Pending", "Cash Payment Pending"] },
    }).session(session);
    if (!booking) return null;

    booking.paymentStatus = "Cancelled";
    booking.bookingStatus = "Cancelled";
    booking.transactionHistory.push({
      status: "Cancelled",
      amount: booking.amount,
      actor: req.authUser.id,
      createdAt: now,
      note: "Organizer cancelled the pending payment and booking.",
    });
    await booking.save({ session });

    const trip = await Trip.findById(booking.trip).session(session);
    if (trip) {
      const hadMembership = trip.members.some(
        (member) => member.role === "TripMate" && member.user.toString() === booking.traveler.toString()
      );
      if (hadMembership) {
        const memberUpdate = await Trip.updateOne(
          {
            _id: trip._id,
            members: { $elemMatch: { user: booking.traveler, role: "TripMate" } },
          },
          {
            $pull: { members: { user: booking.traveler, role: "TripMate" } },
            $inc: { currentMembers: -1 },
            $set: {
              "joinRequests.$[accepted].status": "Cancelled",
              "joinRequests.$[accepted].respondedAt": now,
            },
          },
          {
            arrayFilters: [{ "accepted.user": booking.traveler, "accepted.status": "Accepted" }],
            session,
          }
        );
        if (!memberUpdate.modifiedCount) {
          throw new Error("Could not remove the cancelled booking from the trip.");
        }
        if (trip.status === "Full" && trip.currentMembers - 1 < trip.maxMembers) {
          await Trip.updateOne(
            { _id: trip._id, status: "Full" },
            { $set: { status: "Open" } },
            { session }
          );
        }
        await User.updateOne(
          { _id: booking.traveler, joinedTrips: trip._id },
          { $pull: { joinedTrips: trip._id }, $inc: { totalTripsJoined: -1 } },
          { session }
        );
      }
      await ChatConversation.updateOne(
        { trip: booking.trip, traveler: booking.traveler },
        { $set: { status: "Disabled" } },
        { session }
      );
    }

    await addNotification(booking.traveler, {
      type: "booking-cancelled",
      title: "Booking cancelled",
      detail: `Your unpaid booking${trip?.title ? ` for ${trip.title}` : ""} was cancelled and the trip seat was released.`,
      relatedTrip: booking.trip,
    }, session);
    return booking;
  });
  if (!result) {
    return res.status(409).json({
      success: false,
      message: "Only an accepted booking with a pending payment can be cancelled.",
    });
  }
  res.json({
    success: true,
    message: "Pending payment cancelled, booking removed, and the trip seat released.",
    data: result,
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const [bookings, appeals] = await Promise.all([
    BookingPayment.find({ traveler: req.authUser.id })
      .populate(paymentPopulate)
      .sort({ updatedAt: -1 })
      .lean(),
    NoShowAppeal.find({ traveler: req.authUser.id })
      .select("booking status decisionReason")
      .lean(),
  ]);
  const appealsByBooking = new Map(appeals.map((appeal) => [appeal.booking.toString(), appeal]));
  const data = bookings.map((booking) => ({
    ...booking,
    noShowAppealStatus: appealsByBooking.get(booking._id.toString())?.status || "",
    noShowAppealDecisionReason: appealsByBooking.get(booking._id.toString())?.decisionReason || "",
  }));
  res.json({ success: true, count: data.length, data });
});

const getMyBooking = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  if (!mongoose.isObjectIdOrHexString(bookingId)) {
    return res.status(400).json({ success: false, message: "Invalid booking ID." });
  }
  const isAdmin = req.authUser?.role === "Admin";
  const filter = isAdmin
    ? { _id: bookingId }
    : { _id: bookingId, traveler: req.authUser.id };
  const booking = await BookingPayment.findOne(filter).populate(paymentPopulate).lean();
  if (!booking) return res.status(404).json({ success: false, message: "Booking not found." });
  res.json({ success: true, data: booking });
});

module.exports = {
  getOrganizerPayments,
  getOrganizerPaymentAnalytics,
  getOrganizerPayment,
  markCashPaymentPaid,
  cancelPendingBooking,
  getMyBookings,
  getMyBooking,
};
