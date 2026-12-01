
const express = require("express");
const router = express.Router();

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  getFeedback,
  submitFeedback,
  updateFeedbackStatus
} = require("../controllers/feedbackController");

// Authenticate all feedback routes
router.use(authenticateUser);

// Get feedback visible to the authenticated user
router.get("/", getFeedback);

// Students and Parents: submit feedback
router.post(
  "/",
  authorizeRoles("Student", "Parent"),
  submitFeedback
);

// Admin and Principal: update feedback status
router.patch(
  "/:feedbackId/status",
  authorizeRoles("Admin", "Principal"),
  updateFeedbackStatus
);

module.exports = router;
