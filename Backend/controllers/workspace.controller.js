const Workspace = require("../models/workspace.model");
const User = require("../models/user.model");

// 🔐 Check if logged user is admin
const isAdmin = (workspace, userId) => {
  const member = workspace.members.find(
    (m) => m.user.toString() === userId.toString()
  );

  return member && member.role === "admin";
};


// Generate Unique Workspace Code
const generateWorkspaceCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// ===============================
// 1️⃣ CREATE WORKSPACE (HR)
// ===============================
exports.createWorkspace = async (req, res) => {
  try {
    const { name, description, logo } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Workspace name is required" });
    }

    const user = await User.findById(req.user.id);

    if (user.workspaceId) {
      return res.status(400).json({
        message: "You already belong to a workspace"
      });
    }

    let code;
    let existing;

    do {
      code = generateWorkspaceCode();
      existing = await Workspace.findOne({ workspaceCode: code });
    } while (existing);

    const workspace = await Workspace.create({
      name,
      description: description || "",
      logo: logo || "",
      workspaceCode: code,
      owner: user._id,
      members: [
        {
          user: user._id,
          role: "admin"
        }
      ]
    });

    // Update user
    user.workspaceId = workspace._id;
    await user.save();

    res.status(201).json({
      message: "Workspace created successfully",
      workspace
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// 2️⃣ JOIN WORKSPACE
// ===============================
exports.joinWorkspace = async (req, res) => {
  try {
    const { workspaceCode } = req.body;

    if (!workspaceCode) {
      return res.status(400).json({ message: "Workspace code is required" });
    }

    const user = await User.findById(req.user.id);

    if (user.workspaceId) {
      return res.status(400).json({
        message: "You already belong to a workspace"
      });
    }

    const workspace = await Workspace.findOne({ workspaceCode });

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    workspace.members.push({
      user: user._id,
      role: "employee"
    });

    await workspace.save();

    user.workspaceId = workspace._id;
    await user.save();

    res.status(200).json({
      message: "Joined workspace successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===============================
// 3️⃣ GET MY WORKSPACE
// ===============================
exports.getMyWorkspace = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.workspaceId) {
      return res.status(404).json({
        message: "You are not part of any workspace"
      });
    }

    const workspace = await Workspace.findById(user.workspaceId)
      .populate("owner", "name email")
      .populate("members.user", "name email status");

    res.status(200).json({ workspace });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// REMOVE MEMBER
exports.removeMember = async (req, res) => {
  try {
    const { memberId } = req.params;

    const workspace = await Workspace.findById(req.user.workspaceId);

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    if (!isAdmin(workspace, req.user.id)) {
      return res.status(403).json({ message: "Only admin can remove members" });
    }

    if (workspace.owner.toString() === memberId) {
      return res.status(400).json({
        message: "Owner cannot be removed"
      });
    }

    workspace.members = workspace.members.filter(
      (m) => m.user.toString() !== memberId
    );

    await workspace.save();

    await User.findByIdAndUpdate(memberId, {
      workspaceId: null
    });

    res.status(200).json({
      message: "Member removed successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CHANGE MEMBER ROLE
exports.changeMemberRole = async (req, res) => {
  try {
    const { memberId } = req.params;
    const { role } = req.body;

    if (!["admin", "employee"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role"
      });
    }

    const workspace = await Workspace.findById(req.user.workspaceId);

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    if (!isAdmin(workspace, req.user.id)) {
      return res.status(403).json({
        message: "Only admin can change roles"
      });
    }

    const member = workspace.members.find(
      (m) => m.user.toString() === memberId
    );

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    member.role = role;

    await workspace.save();

    res.status(200).json({
      message: "Role updated successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// REGENERATE WORKSPACE CODE
exports.regenerateWorkspaceCode = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.user.workspaceId);

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    if (!isAdmin(workspace, req.user.id)) {
      return res.status(403).json({
        message: "Only admin can regenerate code"
      });
    }

    let newCode;
    let exists;

    do {
      newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      exists = await Workspace.findOne({ workspaceCode: newCode });
    } while (exists);

    workspace.workspaceCode = newCode;
    await workspace.save();

    res.status(200).json({
      message: "Workspace code regenerated",
      workspaceCode: newCode
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LEAVE WORKSPACE
exports.leaveWorkspace = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.workspaceId) {
      return res.status(400).json({
        message: "You are not part of any workspace"
      });
    }

    const workspace = await Workspace.findById(user.workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    // ❌ Owner cannot leave
    if (workspace.owner.toString() === req.user.id.toString()) {
      return res.status(400).json({
        message: "Owner cannot leave workspace. Delete it instead."
      });
    }

    // Remove user from members array
    workspace.members = workspace.members.filter(
      (m) => m.user.toString() !== req.user.id.toString()
    );

    await workspace.save();

    // Remove workspaceId from user
    user.workspaceId = null;
    await user.save();

    res.status(200).json({
      message: "Left workspace successfully"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE WORKSPACE (Admin / Owner)
exports.updateWorkspace = async (req, res) => {
  try {
    const { name, description, logo } = req.body;

    const workspace = await Workspace.findById(req.user.workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    // Check if user is admin
    const member = workspace.members.find(
      (m) => m.user.toString() === req.user.id.toString()
    );

    if (!member || (member.role !== "admin" && workspace.owner.toString() !== req.user.id.toString())) {
      return res.status(403).json({
        message: "Only admin or owner can update workspace"
      });
    }

    // Update fields if provided
    if (name) workspace.name = name;
    if (description) workspace.description = description;
    if (logo) workspace.logo = logo;

    await workspace.save();

    res.status(200).json({
      message: "Workspace updated successfully",
      workspace
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE WORKSPACE (Owner Only)
exports.deleteWorkspace = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.user.workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    // Only owner can delete
    if (workspace.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        message: "Only owner can delete workspace"
      });
    }

    // Remove workspaceId from all members
    await User.updateMany(
      { workspaceId: workspace._id },
      { $set: { workspaceId: null } }
    );

    await workspace.deleteOne();

    res.status(200).json({
      message: "Workspace deleted successfully"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET WORKSPACE MEMBERS LIST
exports.getWorkspaceMembers = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.user.workspaceId)
      .populate("members.user", "name email status")
      .populate("owner", "name email");

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    // Check if requester is part of workspace
    const isMember = workspace.members.find(
      (m) => m.user._id.toString() === req.user.id.toString()
    );

    if (!isMember && workspace.owner._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    res.status(200).json({
      owner: workspace.owner,
      members: workspace.members
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
