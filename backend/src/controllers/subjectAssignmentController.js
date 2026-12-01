
const assignmentService =
    require("../services/subjectAssignmentService");


// CREATE ASSIGNMENT
async function createAssignment(req, res) {
    try {
        const data = await assignmentService.createAssignment(
            req.supabase,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Teacher assigned to subject and class successfully.",
            data
        });

    } catch (error) {
        console.error("Create assignment error:", error);

        const statusCode = error?.code === "23505" ? 409 : 400;

return res.status(statusCode).json({
    success: false,
    message: error?.message || "An unexpected error occurred."
});
    }
}


// GET ALL ASSIGNMENTS
async function getAssignments(req, res) {
    try {
        const data = await assignmentService.getAssignments(
            req.supabase,
            req.query
        );

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get assignments error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// GET ASSIGNMENT BY ID
async function getAssignmentById(req, res) {
    try {
        const data = await assignmentService.getAssignmentById(
            req.supabase,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            data
        });

    } catch (error) {
        console.error("Get assignment error:", error);

        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
}


// UPDATE ASSIGNMENT
async function updateAssignment(req, res) {
    try {
        const data = await assignmentService.updateAssignment(
            req.supabase,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Assignment updated successfully.",
            data
        });

    } catch (error) {
        console.error("Update assignment error:", error);

        return res.status(
            error.code === "23505" ? 409 : 400
        ).json({
            success: false,
            message: error.message
        });
    }
}


// DEACTIVATE ASSIGNMENT
async function deactivateAssignment(req, res) {
    try {
        const data = await assignmentService.deactivateAssignment(
            req.supabase,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: "Assignment deactivated successfully.",
            data
        });

    } catch (error) {
        console.error("Deactivate assignment error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


module.exports = {
    createAssignment,
    getAssignments,
    getAssignmentById,
    updateAssignment,
    deactivateAssignment
};
