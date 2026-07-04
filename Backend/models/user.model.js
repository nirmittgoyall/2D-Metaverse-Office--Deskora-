const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    bio: {
      type: String,
      default: ""
    },

    refreshToken: {
      type: String,
      default: null
    },

    resetPasswordToken: {
      type: String,
      default: null
    },

    resetPasswordExpire: {
      type: Date,
      default: null
    },

    avatar: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["online", "offline", "away", "busy"],
      default: "offline"
    },

    lastSeen: {
      type: Date,
      default: Date.now
    },

    isBlocked: {
      type: Boolean,
      default: false
    },
    
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      default: null
    },

    role: {
      type: String,
      enum: ["admin", "employee"],
      default: "employee"
    },

    presence: {
      workspaceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Workspace",
        default: null
      },
      roomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
        default: null
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema); 
