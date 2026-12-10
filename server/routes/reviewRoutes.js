const express = require("express");
const { body } = require("express-validator");
const authMiddleware = require("../middleware/authMiddleware");
const { handleValidationResult } = require("../middleware/validationMiddleware");
const {
  createReview,
  getReviewsForUser,
  getMyTripReviews,
  deleteReview,
} = require("../controllers/reviewController");

const router = express.Router();
const validateReview = [
  body("userId").isMongoId(),
  body("tripId").isMongoId(),
  body("rating").isInt({ min: 1, max: 5 }),
  body("comment")
    .optional()
    .isString()
    .withMessage("Comment must be text.")
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Comment must be 2000 characters or fewer."),
  handleValidationResult,
];

router.get("/user/:userId", getReviewsForUser);
router.get("/user", authMiddleware, getReviewsForUser);
router.get("/organizer/:userId", getReviewsForUser);
router.get("/organizer", authMiddleware, getReviewsForUser);
router.get("/trips/:tripId/mine", authMiddleware, getMyTripReviews);
router.post("/", authMiddleware, validateReview, createReview);
router.delete("/:reviewId", authMiddleware, deleteReview);
router.delete("/", authMiddleware, deleteReview);

module.exports = router;
