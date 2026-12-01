
const express = require("express");

const router = express.Router();

const { authenticateUser } =
    require("../middleware/authMiddleware");

const { authorizeRoles } =
    require("../middleware/roleMiddleware");

const parentPortalController =
    require("../controllers/parentPortalController");

// All endpoints require an authenticated Parent account
router.use(
    authenticateUser,
    authorizeRoles("Parent")
);

router.get(
    "/me",
    parentPortalController.getMyProfile
);

router.get(
    "/children",
    parentPortalController.getMyChildren
);

router.get(
    "/children/:studentId",
    parentPortalController.getMyChildById
);

module.exports = router;
