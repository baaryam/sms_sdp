
const express = require("express");

const router = express.Router();

const { authenticateUser } =
    require("../middleware/authMiddleware");

const { authorizeRoles } =
    require("../middleware/roleMiddleware");

const parentController =
    require("../controllers/parentController");

const parentStudentController =
    require("../controllers/parentStudentController");


// All routes require authentication
router.use(authenticateUser);


// ============================================
// PARENT SELF-SERVICE ROUTES
// ============================================

// Parent can retrieve their own profile
router.get(
    "/profile",
    authorizeRoles("Parent"),
    parentController.getMyParentProfile
);

// Parent can view their own linked children
router.get(
    "/profile/students",
    authorizeRoles("Parent"),
    parentStudentController.getMyStudents
);

// Parent dashboard
router.get(
    "/profile/dashboard",
    authorizeRoles("Parent"),
    parentController.getMyParentDashboard
);


// ============================================
// ADMIN-ONLY MANAGEMENT ROUTES
// ============================================

router.use(authorizeRoles("Admin"));


// Parent CRUD
router.post("/", parentController.createParent);

router.get("/", parentController.getParents);

router.get("/:id", parentController.getParentById);

router.put("/:id", parentController.updateParent);

router.patch(
    "/:id/deactivate",
    parentController.deactivateParent
);


// Parent–Student linking
router.post(
    "/:parentId/students",
    parentStudentController.linkParentToStudent
);

router.get(
    "/:parentId/students",
    parentStudentController.getStudentsByParent
);

router.delete(
    "/:parentId/students/:studentId",
    parentStudentController.removeParentStudentLink
);

router.get(
    "/students/:studentId/parents",
    parentStudentController.getParentsByStudent
);


module.exports = router;
