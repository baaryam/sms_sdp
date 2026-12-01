
const express = require("express");

const { authenticateUser } =
    require("../middleware/authMiddleware");

const { authorizeRoles } =
    require("../middleware/roleMiddleware");

const {
    listEnrollments,
    allocateStudent,
    changeEnrollmentStatus
} = require("../controllers/enrollmentController");

const router = express.Router();

router.use(authenticateUser);

// View enrollments
router.get(
    "/",
    authorizeRoles("Admin", "Principal"),
    listEnrollments
);

// Allocate student to a class
router.post(
    "/",
    authorizeRoles("Admin"),
    allocateStudent
);

// Update enrollment status
router.patch(
    "/:id/status",
    authorizeRoles("Admin"),
    changeEnrollmentStatus
);

module.exports = router;
