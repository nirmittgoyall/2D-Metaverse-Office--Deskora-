const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getAllUsers,
  getUserById,
  updateProfile,
  updateStatus,
  deleteMyAccount,
  updatePresence
} = require("../controllers/user.controller");

// USER ROUTES
router.get("/all", authMiddleware, getAllUsers);
router.get("/:id", authMiddleware, getUserById);
router.put("/update-profile", authMiddleware, updateProfile);
router.put("/status", authMiddleware, updateStatus);
router.put("/presence", authMiddleware, updatePresence);
router.delete("/delete-me", authMiddleware, deleteMyAccount);

module.exports = router;
