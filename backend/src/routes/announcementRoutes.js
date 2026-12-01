const express = require("express");
const router = express.Router();

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  publishAnnouncement
} = require("../controllers/announcementController");

// Authenticate all announcement routes
router.use(authenticateUser);

// Get announcements visible to the authenticated user
router.get(
  "/",
  getAnnouncements
);

// Get one announcement by ID
router.get(
  "/:announcementId",
  getAnnouncementById
);

// Admin or Principal: create a Draft announcement
router.post(
  "/",
  authorizeRoles("Admin", "Principal"),
  createAnnouncement
);

// Admin or Principal: publish an announcement
router.patch(
  "/:announcementId/publish",
  authorizeRoles("Admin", "Principal"),
  publishAnnouncement
);

module.exports = router;