const Room = require("../models/room.model");
const Workspace = require("../models/workspace.model");

// CREATE ROOM
exports.createRoom = async (req, res) => {
  try {
    const { name, type, maxMembers } = req.body;

    const workspace = await Workspace.findById(req.user.workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    // Check if user is admin or owner
    const member = workspace.members.find(
      (m) => m.user.toString() === req.user.id.toString()
    );

    const isOwner = workspace.owner.toString() === req.user.id.toString();

    if (!isOwner && (!member || member.role !== "admin")) {
      return res.status(403).json({
        message: "Only admin or owner can create rooms"
      });
    }

    const room = await Room.create({
      name,
      workspace: workspace._id,
      type: type || "public",
      maxMembers: maxMembers || 10,
      members: [
        {
          user: req.user.id,
          role: "host"
        }
      ]
    });

    res.status(201).json({
      message: "Room created successfully",
      room
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL ROOMS OF WORKSPACE
exports.getWorkspaceRooms = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.user.workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    const rooms = await Room.find({ workspace: workspace._id })
      .select("-members"); // optional: hide members for now

    res.status(200).json({
      rooms
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};