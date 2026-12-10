const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const { handleValidationResult } = require("../middleware/validationMiddleware");

const {
  registerUser,
  loginUser,
  logoutUser,
  getProfile,
  deleteAccount,
  applyOrganizer,
} = require("../controllers/userController");

const { isAuthenticated } = require("../middleware/authMiddleware");

const validateAuthInput = (rules) => [...rules, handleValidationResult];

router.post(
  "/register",
  validateAuthInput([
    body("fullName").isString().trim().isLength({ min: 1, max: 100 }),
    body("email").isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 8, max: 128 }),
    body("phone").optional().isString().trim().isLength({ max: 30 }),
  ]),
  registerUser
);

router.post(
  "/login",
  validateAuthInput([
    body("email").isEmail().normalizeEmail(),
    body("password").isString().notEmpty().isLength({ max: 128 }),
  ]),
  loginUser
);

// Logout
router.get("/logout", logoutUser);

// =======================
// User Routes
// =======================

// Get Logged In User Profile
router.get("/profile", isAuthenticated, getProfile);

router.post("/apply-organizer", isAuthenticated, applyOrganizer);

// Delete Account
router.delete("/delete", isAuthenticated, deleteAccount);

module.exports = router;