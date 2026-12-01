
const {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deactivateStudent
} = require("../services/studentService");

async function listStudents(req, res) {
    try {
        const search = req.query.search || "";

        const students = await getAllStudents(
            req.supabase,
            search
        );

        res.status(200).json({
            success: true,
            count: students.length,
            data: students
        });

    } catch (error) {
        console.error("List students error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve students"
        });
    }
}

async function getStudent(req, res) {
    try {
        const student = await getStudentById(
            req.supabase,
            req.params.id
        );

        res.status(200).json({
            success: true,
            data: student
        });

    } catch (error) {
        console.error("Get student error:", error.message);

        res.status(404).json({
            success: false,
            message: "Student not found or access denied"
        });
    }
}

async function registerStudent(req, res) {
    try {
        const {
            admission_no,
            student_name,
            date_of_birth,
            gender,
            contact,
            address,
            admission_date
        } = req.body;

        if (
            !admission_no ||
            !student_name ||
            !date_of_birth ||
            !admission_date
        ) {
            return res.status(400).json({
                success: false,
                message: "Admission number, student name, date of birth and admission date are required"
            });
        }

        const student = await createStudent(
            req.supabase,
            {
                admission_no,
                student_name,
                date_of_birth,
                gender,
                contact,
                address,
                admission_date,
                status: "Active"
            }
        );

        res.status(201).json({
            success: true,
            message: "Student registered successfully",
            data: student
        });

} catch (error) {
    console.error("Register student error:", error);

    res.status(400).json({
        success: false,
        message: "Student registration failed",
        error: error.message,
        code: error.code || null
    });
}
}


const ALLOWED_STUDENT_FIELDS = [
    "admission_no",
    "student_name",
    "date_of_birth",
    "gender",
    "contact",
    "address",
    "admission_date",
    "status"
];

async function editStudent(req, res) {
    try {
        const updates = {};

        // Only allow approved student fields
        for (const field of ALLOWED_STUDENT_FIELDS) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one valid field to update"
            });
        }

        // Validate student status
        const validStatuses = [
            "Active",
            "Inactive",
            "Graduated",
            "Transferred"
        ];

        if (
            updates.status !== undefined &&
            !validStatuses.includes(updates.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid student status"
            });
        }

        const student = await updateStudent(
            req.supabase,
            req.params.id,
            updates
        );

        return res.status(200).json({
            success: true,
            message: "Student updated successfully",
            data: student
        });

    } catch (error) {
        console.error("Update student error:", error);

        return res.status(400).json({
            success: false,
            message: "Unable to update student. Check the supplied information."
        });
    }
}

async function deactivateStudentRecord(req, res) {
    try {
        const student = await deactivateStudent(
            req.supabase,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: "Student deactivated successfully",
            data: student
        });

    } catch (error) {
        console.error("Deactivate student error:", error);

        return res.status(400).json({
            success: false,
            message: "Unable to deactivate student"
        });
    }
}


module.exports = {
    listStudents,
    getStudent,
    registerStudent,
    editStudent,
    deactivateStudentRecord
};
