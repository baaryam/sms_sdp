const express = require("express");
const router = express.Router();

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");


const {
  createExaminationResult,
  updateExaminationResult,
  publishExaminationResult,
  getStudentPublishedResults,
  getParentPublishedResults
} = require("../controllers/examinationResultController");


// Authenticate all examination result routes
router.use(authenticateUser);

// Create examination result / enter marks
router.post(
  "/",
  authorizeRoles("Admin", "Teacher"),
  createExaminationResult
);

// Update examination result / update marks
router.put(
  "/:resultId",
  authorizeRoles("Admin", "Teacher"),
  updateExaminationResult
);


router.patch(
  "/:resultId/publish",
  authorizeRoles("Admin"),
  publishExaminationResult
);

// Student: view own published results
router.get(
  "/student/my-results",
  authorizeRoles("Student"),
  getStudentPublishedResults
);

// Parent: view published results of linked children
router.get(
  "/parent/children-results",
  authorizeRoles("Parent"),
  getParentPublishedResults
);


module.exports = router;