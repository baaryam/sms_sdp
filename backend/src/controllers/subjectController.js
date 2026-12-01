
const subjectService = require("../services/subjectService");

const handleError = (res, error, action) => {
    console.error(`${action} error:`, error);

    // Duplicate subject code
    if (error.code === "23505") {
        return res.status(409).json({
            success: false,
            message: "A subject with this subject code already exists."
        });
    }

    // Record not found
    if (
        error.code === "PGRST116" ||
        error.message?.includes("No rows")
    ) {
        return res.status(404).json({
            success: false,
            message: "Subject not found."
        });
    }

    return res.status(500).json({
        success: false,
        message: `Unable to ${action.toLowerCase()}.`
    });
};

// GET /api/subjects
const getSubjects = async (req, res) => {
    try {
        const subjects = await subjectService.getSubjects(
            req.supabase
        );

        return res.status(200).json({
            success: true,
            message: "Subjects retrieved successfully.",
            data: subjects
        });
    } catch (error) {
        return handleError(res, error, "Retrieve subjects");
    }
};

// GET /api/subjects/:id
const getSubjectById = async (req, res) => {
    try {
        const subject = await subjectService.getSubjectById(
            req.supabase,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: "Subject retrieved successfully.",
            data: subject
        });
    } catch (error) {
        return handleError(res, error, "Retrieve subject");
    }
};

// POST /api/subjects
const createSubject = async (req, res) => {
    try {
        const {
            subject_name,
            subject_code
        } = req.body;

        if (
            typeof subject_name !== "string" ||
            !subject_name.trim() ||
            typeof subject_code !== "string" ||
            !subject_code.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Subject name and subject code are required."
            });
        }

        const subject = await subjectService.createSubject(
            req.supabase,
            {
                ...req.body,
                subject_name: subject_name.trim(),
                subject_code: subject_code.trim()
            }
        );

        return res.status(201).json({
            success: true,
            message: "Subject created successfully.",
            data: subject
        });
    } catch (error) {
        return handleError(res, error, "Create subject");
    }
};

// PUT /api/subjects/:id
const updateSubject = async (req, res) => {
    try {
        const subject = await subjectService.updateSubject(
            req.supabase,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Subject updated successfully.",
            data: subject
        });
    } catch (error) {
        return handleError(res, error, "Update subject");
    }
};

// PATCH /api/subjects/:id/status
const updateSubjectStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Active", "Inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Active or Inactive."
            });
        }

        const subject = await subjectService.updateSubjectStatus(
            req.supabase,
            req.params.id,
            status
        );

        return res.status(200).json({
            success: true,
            message: "Subject status updated successfully.",
            data: subject
        });
    } catch (error) {
        return handleError(res, error, "Update subject status");
    }
};

module.exports = {
    getSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    updateSubjectStatus
};
