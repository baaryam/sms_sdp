
const express = require("express");

const router = express.Router();

const { authenticateUser } =
    require("../middleware/authMiddleware");

const { authorizeRoles } =
    require("../middleware/roleMiddleware");

const assignmentController =
    require("../controllers/subjectAssignmentController");

router.use(
    authenticateUser,
    authorizeRoles("Admin")
);

router.post(
    "/",
    assignmentController.createAssignment
);

router.get(
    "/",
    assignmentController.getAssignments
);

router.get(
    "/:id",
    assignmentController.getAssignmentById
);

router.put(
    "/:id",
    assignmentController.updateAssignment
);

router.patch(
    "/:id/deactivate",
    assignmentController.deactivateAssignment
);

module.exports = router;
