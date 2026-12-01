
const express = require("express");

const {
    authenticateUser
} = require("../middleware/authMiddleware");

const {
    authorizeRoles
} = require("../middleware/roleMiddleware");

const subjectController =
    require("../controllers/subjectController");

const router = express.Router();

router.use(authenticateUser);

// View subjects
router.get(
    "/",
    authorizeRoles("Admin", "Principal"),
    subjectController.getSubjects
);

// View subject by ID
router.get(
    "/:id",
    authorizeRoles("Admin", "Principal"),
    subjectController.getSubjectById
);

// Create subject
router.post(
    "/",
    authorizeRoles("Admin"),
    subjectController.createSubject
);

// Update subject
router.put(
    "/:id",
    authorizeRoles("Admin"),
    subjectController.updateSubject
);

// Activate or deactivate subject
router.patch(
    "/:id/status",
    authorizeRoles("Admin"),
    subjectController.updateSubjectStatus
);

module.exports = router;
