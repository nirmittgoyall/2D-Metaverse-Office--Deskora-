const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  createWorkspace,
  joinWorkspace,
  getMyWorkspace,
  removeMember,
  changeMemberRole,
  regenerateWorkspaceCode,
  leaveWorkspace,
  updateWorkspace,
  deleteWorkspace,
  getWorkspaceMembers
} = require("../controllers/workspace.controller");



router.post("/create", authMiddleware, createWorkspace);
router.post("/join", authMiddleware, joinWorkspace);
router.get("/my", authMiddleware, getMyWorkspace);
router.delete("/member/:memberId", authMiddleware, removeMember);
router.put("/member/:memberId/role", authMiddleware, changeMemberRole);
router.put("/regenerate-code", authMiddleware, regenerateWorkspaceCode);
router.post("/leave", authMiddleware, leaveWorkspace);
router.put("/update", authMiddleware, updateWorkspace);
router.delete("/delete", authMiddleware, deleteWorkspace);
router.get("/members", authMiddleware, getWorkspaceMembers);


module.exports = router;
