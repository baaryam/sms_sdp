
const teacherService = require("../services/teacherService");

// CREATE TEACHER
async function createTeacher(req, res) {
    try {
        const {
            username,
            email,
            password,
            staff_name
        } = req.body;

        if (!username || !email || !password || !staff_name) {
            return res.status(400).json({
                success: false,
                message:
                    "Username, email, password and staff name are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const data = await teacherService.createTeacher({
            ...req.body,
            username: username.trim(),
            email: email.trim().toLowerCase(),
            staff_name: staff_name.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Teacher account created successfully.",
            data
        });

    } catch (error) {
        console.error("Create teacher error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// GET ALL TEACHERS
async function getTeachers(req, res) {
    try {
        const data = await teacherService.getTeachers(req.supabase);

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get teachers error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// GET TEACHER BY ID
async function getTeacherById(req, res) {
    try {
        const data = await teacherService.getTeacherById(
            req.supabase,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            data
        });

    } catch (error) {
        console.error("Get teacher error:", error);

        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
}


// UPDATE TEACHER
async function updateTeacher(req, res) {
    try {
        const data = await teacherService.updateTeacher(
            req.supabase,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Teacher details updated successfully.",
            data
        });

    } catch (error) {
        console.error("Update teacher error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// DEACTIVATE TEACHER
async function deactivateTeacher(req, res) {
    try {
        const data = await teacherService.deactivateTeacher(
            req.supabase,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: "Teacher account deactivated successfully.",
            data
        });

    } catch (error) {
        console.error("Deactivate teacher error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


module.exports = {
    createTeacher,
    getTeachers,
    getTeacherById,
    updateTeacher,
    deactivateTeacher
};
