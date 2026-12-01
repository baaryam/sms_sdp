
const express = require("express");
const router = express.Router();

const timetableController = require("../controllers/timetableController");

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All timetable routes require authentication
router.use(authenticateUser);

// Create timetable entry - Admin only
router.post(
  "/",
  authorizeRoles("Admin"),
  timetableController.createTimetable
);

// Get all timetable entries - Admin and Principal
router.get(
  "/",
  authorizeRoles("Admin", "Principal"),
  timetableController.getTimetables
);

// Teacher portal timetable
router.get(
  "/teacher",
  authorizeRoles("Teacher"),
  timetableController.getTeacherPortalTimetable
);

// Student portal timetable
router.get(
  "/student",
  authorizeRoles("Student"),
  timetableController.getStudentPortalTimetable
);

// Parent portal timetable
router.get(
  "/parent",
  authorizeRoles("Parent"),
  timetableController.getParentPortalTimetable
);

// Get timetable entry by ID - Admin and Principal
// Keep this parameter route after the specific portal routes
router.get(
  "/:id",
  authorizeRoles("Admin", "Principal"),
  timetableController.getTimetableById
);

// Update timetable entry - Admin only
router.put(
  "/:id",
  authorizeRoles("Admin"),
  timetableController.updateTimetable
);

// Delete timetable entry - Admin only
router.delete(
  "/:id",
  authorizeRoles("Admin"),
  timetableController.deleteTimetable
);

module.exports = router;
