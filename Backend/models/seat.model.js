const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema(
  {
    office: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Office",
      required: true
    },

    name: {
      type: String,
      default: "Desk"
    },

    x: {
      type: Number,
      required: true
    },

    y: {
      type: Number,
      required: true
    },

    seatType: {
      type: String,
      enum: ["desk", "meeting", "sofa"],
      default: "desk"
    },

    isOccupied: {
      type: Boolean,
      default: false
    },

    occupiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Seat", seatSchema);
