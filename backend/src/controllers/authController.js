
const {
    loginUser,
    refreshUserSession,
    logoutUser
} = require("../services/authService");

async function login(req, res) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const result = await loginUser(email.trim(), password);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });
    } catch (error) {
        console.error("Login error:", error.message);

        if (error.message === "Invalid email or password") {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (
            error.message === "Your account is not active" ||
            error.message ===
                "Your account does not have an assigned role."
        ) {
            return res.status(403).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to complete login. Please try again."
        });
    }
}

async function refresh(req, res) {
    try {
        const { refresh_token } = req.body || {};

        if (
            typeof refresh_token !== "string" ||
            !refresh_token.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid refresh token is required."
            });
        }

        const tokens = await refreshUserSession(refresh_token);

        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            data: tokens
        });
    } catch (error) {
        console.error("Refresh error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Unable to refresh session. Please log in again."
        });
    }
}

async function logout(req, res) {
    try {
        const { refresh_token } = req.body || {};
        const authHeader = req.headers.authorization;

        const bearerMatch = authHeader?.match(/^Bearer\s+(\S+)$/i);
        const accessToken = bearerMatch?.[1];

        if (!accessToken) {
            return res.status(401).json({
                success: false,
                message: "A valid access token is required."
            });
        }

        if (
            typeof refresh_token !== "string" ||
            !refresh_token.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid refresh token is required."
            });
        }

        await logoutUser(accessToken, refresh_token);

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    } catch (error) {
        console.error("Logout error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Unable to complete logout. Please log in again."
        });
    }
}

module.exports = {
    login,
    refresh,
    logout
};
