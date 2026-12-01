
const express = require("express");

const {
    authenticateUser
} = require("../middleware/authMiddleware");

const {
    login,
    refresh,
    logout
} = require("../controllers/authController");

const router = express.Router();

// Login
router.post("/login", login);

// Refresh access token
router.post("/refresh", refresh);

// Logout authenticated user
router.post("/logout", authenticateUser, logout);

// Get current user
router.get("/me", authenticateUser, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Authentication successful",
        user: req.user
    });
});

module.exports = router;
