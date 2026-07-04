const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  createSeat,
  getSeatsByOffice,
  sitOnSeat,
  leaveSeat
} = require("../controllers/seat.controller");

router.post("/create", authMiddleware, createSeat);
router.get("/office/:officeId", authMiddleware, getSeatsByOffice);

router.put("/sit/:seatId", authMiddleware, sitOnSeat);
router.put("/leave/:seatId", authMiddleware, leaveSeat);

module.exports = router;
