
const express = require("express");

const {
    authenticateUser
} = require("../middleware/authMiddleware");

const {
    authorizeRoles
} = require("../middleware/roleMiddleware");

const {
    listStudents,
    getStudent,
    registerStudent,
    editStudent,
    deactivateStudentRecord
} = require("../controllers/studentController");

const router = express.Router();

// All student routes require authentication
router.use(authenticateUser);

// Admin and Principal can view all students
router.get(
    "/",
    authorizeRoles("Admin", "Principal"),
    listStudents
);

// Admin and Principal can view individual student details
router.get(
    "/:id",
    authorizeRoles("Admin", "Principal"),
    getStudent
);

// Only Admin can register students
router.post(
    "/",
    authorizeRoles("Admin"),
    registerStudent
);


// Update student information — Admin only
router.put(
    "/:id",
    authorizeRoles("Admin"),
    editStudent
);

// Deactivate student — Admin only
router.patch(
    "/:id/deactivate",
    authorizeRoles("Admin"),
    deactivateStudentRecord
);

module.exports = router;
