const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },

    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },

    type: {
      type: String,
      enum: ["public", "private"],
      default: "public"
    },

    maxMembers: {
      type: Number,
      default: 10
    },

    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },
        role: {
          type: String,
          enum: ["host", "moderator", "participant"],
          default: "participant"
        }
      }
    ],

    rules: {
      micAllowed: {
        type: Boolean,
        default: true
      },
      chatAllowed: {
        type: Boolean,
        default: true
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);
