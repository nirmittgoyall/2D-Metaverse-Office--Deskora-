const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  joinOffice,
  updatePosition,
  getPlayersInOffice
} = require("../controllers/player.controller");

router.post("/join-office", authMiddleware, joinOffice);
router.put("/update-position", authMiddleware, updatePosition);
router.get("/office/:officeId", authMiddleware, getPlayersInOffice);

module.exports = router;
