const { promoteStudent } =
    require("../services/promotionService");

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function promoteStudentRecord(req, res) {
    try {
        const {
            student_id,
            previous_enrollment_id,
            new_class_id,
            new_academic_year_id
        } = req.body || {};

        const promotionIds = [
            student_id,
            previous_enrollment_id,
            new_class_id,
            new_academic_year_id
        ];

        if (!promotionIds.every(
            id => typeof id === "string" && UUID_REGEX.test(id)
        )) {
            return res.status(400).json({
                success: false,
                message: "Valid promotion IDs are required"
            });
        }

        const newEnrollmentId = await promoteStudent(
            req.supabase,
            {
                student_id,
                previous_enrollment_id,
                new_class_id,
                new_academic_year_id
            }
        );

        return res.status(200).json({
            success: true,
            message: "Student promoted successfully",
            data: {
                new_enrollment_id: newEnrollmentId
            }
        });

    } catch (error) {
        console.error("Student promotion error:", error);

        if (error.code === "42501") {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to promote students"
            });
        }

        // PostgreSQL invalid input / constraint errors
        if (
            error.code === "23505" ||
            error.code === "23503" ||
            error.code === "23514" ||
            error.code === "22P02"
        ) {
            return res.status(400).json({
                success: false,
                message: "Promotion could not be completed. Check the student, class, and academic year."
            });
        }

        return res.status(500).json({
            success: false,
            message: "An unexpected error occurred during student promotion"
        });
    }
}

module.exports = { promoteStudentRecord };