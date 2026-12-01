
const express = require("express");
const router = express.Router();

const examinationController = require("../controllers/examinationController");

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(authenticateUser);

// Admin and Principal can manage examinations
router.post(
  "/",
  authorizeRoles("Admin", "Teacher"),
  examinationController.createExamination
);

router.get(
  "/",
  authorizeRoles("Admin", "Principal", "Teacher"),
  examinationController.getExaminations
);

router.get(
  "/:id",
  authorizeRoles("Admin", "Principal", "Teacher"),
  examinationController.getExaminationById
);

router.put(
  "/:id",
  authorizeRoles("Admin", "Teacher"),
  examinationController.updateExamination
);

router.delete(
  "/:id",
  authorizeRoles("Admin", "Teacher"),
  examinationController.deleteExamination
);

module.exports = router;
