const Office = require("../models/office.model");
const Workspace = require("../models/workspace.model");

// CREATE OFFICE AREA
exports.createOffice = async (req, res) => {
  try {
    const { workspaceId, name, width, height, backgroundImage } = req.body;

    if (!workspaceId || !name) {
      return res.status(400).json({ message: "workspaceId and name are required" });
    }

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    const isMember = workspace.members.find(
      (m) => m.user.toString() === req.user.id
    );

    if (!isMember) {
      return res.status(403).json({ message: "Access denied" });
    }

    const office = await Office.create({
      workspace: workspaceId,
      name,
      width: width || 1000,
      height: height || 600,
      backgroundImage: backgroundImage || "",
      createdBy: req.user.id
    });

    res.status(201).json({
      message: "Office created successfully",
      office
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET ALL OFFICES OF WORKSPACE
exports.getOfficesByWorkspace = async (req, res) => {
  try {
    const { workspaceId } = req.params;

    const offices = await Office.find({ workspace: workspaceId });

    res.status(200).json({
      message: "Offices fetched successfully",
      offices
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET SINGLE OFFICE
exports.getOfficeDetails = async (req, res) => {
  try {
    const office = await Office.findById(req.params.id);

    if (!office) {
      return res.status(404).json({ message: "Office not found" });
    }

    res.status(200).json({
      message: "Office fetched successfully",
      office
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
