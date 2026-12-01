const express = require("express");

const { authenticateUser } =
    require("../middleware/authMiddleware");

const { authorizeRoles } =
    require("../middleware/roleMiddleware");

const { promoteStudentRecord } =
    require("../controllers/promotionController");

const router = express.Router();

router.post(
    "/",
    authenticateUser,
    authorizeRoles("Admin"),
    promoteStudentRecord
);

module.exports = router;