const Seat = require("../models/seat.model");
const Office = require("../models/office.model");

// CREATE SEAT
exports.createSeat = async (req, res) => {
  try {
    const { officeId, name, x, y, seatType } = req.body;

    if (!officeId || x === undefined || y === undefined) {
      return res.status(400).json({ message: "officeId, x, y are required" });
    }

    const office = await Office.findById(officeId);

    if (!office) {
      return res.status(404).json({ message: "Office not found" });
    }

    const seat = await Seat.create({
      office: officeId,
      name: name || "Desk",
      x,
      y,
      seatType: seatType || "desk"
    });

    res.status(201).json({
      message: "Seat created successfully",
      seat
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET ALL SEATS OF OFFICE
exports.getSeatsByOffice = async (req, res) => {
  try {
    const { officeId } = req.params;

    const seats = await Seat.find({ office: officeId }).populate(
      "occupiedBy",
      "name email avatar status"
    );

    res.status(200).json({
      message: "Seats fetched successfully",
      seats
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// SIT ON SEAT
exports.sitOnSeat = async (req, res) => {
  try {
    const { seatId } = req.params;

    const seat = await Seat.findById(seatId);

    if (!seat) {
      return res.status(404).json({ message: "Seat not found" });
    }

    if (seat.isOccupied) {
      return res.status(400).json({ message: "Seat already occupied" });
    }

    // ✅ ADD THIS CHECK HERE
    const alreadySitting = await Seat.findOne({
      occupiedBy: req.user.id,
      isOccupied: true
    });

    if (alreadySitting) {
      return res.status(400).json({
        message: "You are already sitting on another seat",
        seatId: alreadySitting._id
      });
    }

    seat.isOccupied = true;
    seat.occupiedBy = req.user.id;

    await seat.save();

    res.status(200).json({
      message: "User sat on seat successfully",
      seat
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// LEAVE SEAT
exports.leaveSeat = async (req, res) => {
  try {
    const { seatId } = req.params;

    const seat = await Seat.findById(seatId);

    if (!seat) {
      return res.status(404).json({ message: "Seat not found" });
    }

    if (!seat.isOccupied) {
      return res.status(400).json({ message: "Seat is already empty" });
    }

    if (seat.occupiedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not sitting on this seat" });
    }

    seat.isOccupied = false;
    seat.occupiedBy = null;

    await seat.save();

    res.status(200).json({
      message: "User left seat successfully",
      seat
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
