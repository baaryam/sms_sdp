
const parentService = require("../services/parentService");

// CREATE PARENT
async function createParent(req, res) {
    try {
        const {
            username,
            email,
            password,
            parent_name,
            contact,
            address
        } = req.body;

        if (
            !username ||
            !email ||
            !password ||
            !parent_name ||
            !contact
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Username, email, password, parent name and contact are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const result = await parentService.createParent({
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password,
            parent_name: parent_name.trim(),
            contact: contact.trim(),
            address: address?.trim() || null
        });

        return res.status(201).json({
            success: true,
            message: "Parent account created successfully.",
            data: {
                parent: result.parent,
                username: result.username,
                email: result.email
            }
        });

    } catch (error) {
        console.error("Create parent error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// GET ALL PARENTS
async function getParents(req, res) {
    try {
        const data = await parentService.getParents(req.supabase);

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get parents error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// GET PARENT BY ID
async function getParentById(req, res) {
    try {
        const data = await parentService.getParentById(
            req.supabase,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            data
        });

    } catch (error) {
        console.error("Get parent error:", error);

        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
}


// UPDATE PARENT
async function updateParent(req, res) {
    try {
        const data = await parentService.updateParent(
            req.supabase,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Parent details updated successfully.",
            data
        });

    } catch (error) {
        console.error("Update parent error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// DEACTIVATE PARENT
async function deactivateParent(req, res) {
    try {
        const data = await parentService.deactivateParent(
            req.supabase,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: "Parent account deactivated successfully.",
            data
        });

    } catch (error) {
        console.error("Deactivate parent error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}

// GET LOGGED-IN PARENT PROFILE
async function getMyParentProfile(req, res) {
    try {
        const data = await parentService.getMyParentProfile(
            req.supabase,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Parent profile retrieved successfully.",
            data
        });

    } catch (error) {
        console.error("Get my parent profile error:", error);

        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
}


async function getMyParentDashboard(req, res) {
    try {
        const data = await parentService.getMyParentDashboard(
            req.supabase,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Parent dashboard retrieved successfully.",
            data
        });

    } catch (error) {
        console.error("Get parent dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve parent dashboard."
        });
    }
}


module.exports = {
    createParent,
    getParents,
    getParentById,
    getMyParentProfile,
    getMyParentDashboard,
    updateParent,
    deactivateParent
};
