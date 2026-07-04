const PlayerState = require("../models/playerState.model");
const Workspace = require("../models/workspace.model");
const Office = require("../models/office.model");

// JOIN OFFICE (create player state)
exports.joinOffice = async (req, res) => {
  try {
    const { workspaceId, officeId } = req.body;

    if (!workspaceId || !officeId) {
      return res.status(400).json({ message: "workspaceId and officeId are required" });
    }

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    const isMember = workspace.members.find(
      (m) => m.user.toString() === req.user.id
    );

    if (!isMember) {
      return res.status(403).json({ message: "You are not a member of this workspace" });
    }

    const office = await Office.findById(officeId);

    if (!office) {
      return res.status(404).json({ message: "Office not found" });
    }

    let state = await PlayerState.findOne({ user: req.user.id });

    if (!state) {
      state = await PlayerState.create({
        user: req.user.id,
        workspace: workspaceId,
        office: officeId,
        x: 100,
        y: 100,
        direction: "down",
        isMoving: false
      });
    } else {
      state.workspace = workspaceId;
      state.office = officeId;
      state.x = 100;
      state.y = 100;
      state.direction = "down";
      state.isMoving = false;
      await state.save();
    }

    res.status(200).json({
      message: "Joined office successfully",
      state
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// UPDATE MOVEMENT POSITION
exports.updatePosition = async (req, res) => {
  try {
    const { x, y, direction, isMoving } = req.body;

    const state = await PlayerState.findOne({ user: req.user.id });

    if (!state) {
      return res.status(404).json({ message: "Player state not found" });
    }

    state.x = x;
    state.y = y;

    if (direction) state.direction = direction;
    if (isMoving !== undefined) state.isMoving = isMoving;

    await state.save();

    res.status(200).json({
      message: "Position updated successfully",
      state
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET ALL PLAYERS IN OFFICE
exports.getPlayersInOffice = async (req, res) => {
  try {
    const { officeId } = req.params;

    const players = await PlayerState.find({ office: officeId })
      .populate("user", "name email avatar status");

    res.status(200).json({
      message: "Players fetched successfully",
      players
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
