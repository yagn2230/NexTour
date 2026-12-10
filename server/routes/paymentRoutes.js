const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  getMyBookings,
  getMyBooking,
} = require("../controllers/bookingPaymentController");
const { cancelTripMateBooking } = require("../controllers/noShowController");

const router = express.Router();

router.use(authMiddleware);
router.get("/mine", getMyBookings);
router.patch("/:bookingId/cancel", cancelTripMateBooking);
router.get("/:bookingId", getMyBooking);

module.exports = router;
