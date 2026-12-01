
const enrollmentService = require("../services/enrollmentService");

async function listEnrollments(req, res) {
    try {
        const filters = {
            student_id: req.query.student_id,
            academic_year_id: req.query.academic_year_id,
            class_id: req.query.class_id
        };

        const data = await enrollmentService.getStudentEnrollments(
            req.supabase,
            filters
        );

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("List enrollments error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve student enrollments"
        });
    }
}

async function allocateStudent(req, res) {
    try {
        const {
            student_id,
            class_id,
            academic_year_id
        } = req.body;

        if (!student_id || !class_id || !academic_year_id) {
            return res.status(400).json({
                success: false,
                message: "Student, class and academic year are required"
            });
        }

        const data = await enrollmentService.allocateStudentToClass(
            req.supabase,
            {
                student_id,
                class_id,
                academic_year_id
            }
        );

        return res.status(201).json({
            success: true,
            message: "Student allocated to class successfully",
            data
        });

} catch (error) {
    console.error("Student allocation error:", error);

    if (error.code === "23505") {
        return res.status(409).json({
            success: false,
            message:
                "Student already has an active class enrollment " +
                "for this academic year"
        });
    }

    return res.status(400).json({
        success: false,
        message: "Unable to allocate student. Check the supplied information."
    });
}
}

async function changeEnrollmentStatus(req, res) {
    try {
        const { enrollment_status } = req.body;

        const allowedStatuses = [
            "Active",
            "Completed",
            "Transferred"
        ];

        if (!allowedStatuses.includes(enrollment_status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enrollment status"
            });
        }

        const data = await enrollmentService.updateEnrollmentStatus(
            req.supabase,
            req.params.id,
            enrollment_status
        );

        return res.status(200).json({
            success: true,
            message: "Enrollment status updated successfully",
            data
        });

    } catch (error) {
        console.error("Update enrollment error:", error);

        return res.status(400).json({
            success: false,
            message: "Unable to update enrollment status"
        });
    }
}

module.exports = {
    listEnrollments,
    allocateStudent,
    changeEnrollmentStatus
};
