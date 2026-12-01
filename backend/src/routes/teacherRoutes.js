
const express = require("express");

const router = express.Router();

const { authenticateUser } =
    require("../middleware/authMiddleware");

const { authorizeRoles } =
    require("../middleware/roleMiddleware");

const teacherController =
    require("../controllers/teacherController");

router.use(
    authenticateUser,
    authorizeRoles("Admin")
);

router.post("/", teacherController.createTeacher);

router.get("/", teacherController.getTeachers);

router.get("/:id", teacherController.getTeacherById);

router.put("/:id", teacherController.updateTeacher);

router.patch(
    "/:id/deactivate",
    teacherController.deactivateTeacher
);

module.exports = router;
