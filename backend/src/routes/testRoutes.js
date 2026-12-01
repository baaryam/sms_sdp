
const express = require("express");

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();
// app.use("/api/test", testRoutes);

// Admin-only test endpoint
router.get(
    "/admin",
    authenticateUser,
    authorizeRoles("Admin"),
    (req, res) => {
        res.json({
            success: true,
            message: "Admin access granted",
            role: req.user.role
        });
    }
);

// Principal and Admin test endpoint
router.get(
    "/management",
    authenticateUser,
    authorizeRoles("Admin", "Principal"),
    (req, res) => {
        res.json({
            success: true,
            message: "Management access granted",
            role: req.user.role
        });
    }
);

module.exports = router;
