const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  forgotPassword,
  resetPassword,
  changePassword
} = require("../controllers/auth.controller");

const authMiddleware = require("../middleware/auth.middleware");

// PUBLIC
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.post("/refresh", refreshAccessToken);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// PRIVATE
router.post("/change-password", authMiddleware, changePassword);

module.exports = router;
