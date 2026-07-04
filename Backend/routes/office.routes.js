const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  createOffice,
  getOfficesByWorkspace,
  getOfficeDetails
} = require("../controllers/office.controller");

router.post("/create", authMiddleware, createOffice);
router.get("/workspace/:workspaceId", authMiddleware, getOfficesByWorkspace);
router.get("/:id", authMiddleware, getOfficeDetails);

module.exports = router;
