const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  createRoom,
  getWorkspaceRooms
} = require("../controllers/room.controller");

// Create Room
router.post("/create", authMiddleware, createRoom);

// Get All Rooms
router.get("/", authMiddleware, getWorkspaceRooms);

module.exports = router;
