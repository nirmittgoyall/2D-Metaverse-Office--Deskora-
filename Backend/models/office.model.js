const mongoose = require("mongoose");

const officeSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    width: {
      type: Number,
      default: 1000
    },

    height: {
      type: Number,
      default: 600
    },

    backgroundImage: {
      type: String,
      default: ""
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Office", officeSchema);
