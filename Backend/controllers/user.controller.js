const User = require("../models/user.model");

// 1️⃣ GET ALL USERS (Search + Filter)
exports.getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;

    let query = {};

    // search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    // filter by role
    if (role) {
      query.role = role;
    }

    const users = await User.find(query).select("-password -refreshToken");

    res.status(200).json({
      message: "Users fetched successfully",
      total: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 2️⃣ GET USER BY ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "-password -refreshToken"
    );

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({
      message: "User fetched successfully",
      user
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 3️⃣ UPDATE PROFILE (name, bio, avatar)
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, avatar } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        ...(name && { name }),
        ...(bio && { bio }),
        ...(avatar && { avatar })
      },
      { new: true }
    ).select("-password -refreshToken");

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 4️⃣ UPDATE ONLINE/OFFLINE STATUS + LAST SEEN
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatus = ["online", "offline", "away", "busy"];

    if (!validStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    let updateData = { status };

    if (status === "offline") {
      updateData.lastSeen = new Date();
    }

    const updatedUser = await User.findByIdAndUpdate(req.user.id, updateData, {
      new: true
    }).select("-password -refreshToken");

    res.status(200).json({
      message: "Status updated successfully",
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 5️⃣ DELETE MY ACCOUNT
exports.deleteMyAccount = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.id);

    res.status(200).json({
      message: "Account deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 8️⃣ USER PRESENCE (workspaceId + roomId)
exports.updatePresence = async (req, res) => {
  try {
    const { workspaceId, roomId } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        presence: {
          workspaceId: workspaceId || null,
          roomId: roomId || null
        }
      },
      { new: true }
    ).select("-password -refreshToken");

    res.status(200).json({
      message: "Presence updated successfully",
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
