
const express = require("express");
const router = express.Router();

const subjectEnrollmentController = require("../controllers/subjectEnrollmentController");
const portalSubjectController = require("../controllers/portalSubjectController");

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");


// All routes require authentication
router.use(authenticateUser);

// Admin-only routes
router.get(
  "/",
  authorizeRoles("Admin"),
  subjectEnrollmentController.getEnrollments
);


router.get(
  "/student/me/subjects",
  authorizeRoles("Student"),
  portalSubjectController.getMyStudentSubjects
);

router.get(
  "/parent/my-children/subjects",
  authorizeRoles("Parent"),
  portalSubjectController.getMyChildrenSubjects
);


router.get(
  "/:id",
  authorizeRoles("Admin"),
  subjectEnrollmentController.getEnrollmentById
);

router.post(
  "/",
  authorizeRoles("Admin"),
  subjectEnrollmentController.createEnrollment
);

module.exports = router;
