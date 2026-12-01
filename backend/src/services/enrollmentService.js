function createServiceError(message, code) {
    const error = new Error(message);
    error.code = code;
    return error;
}




async function getStudentEnrollments(supabase, filters = {}) {
    let query = supabase
        .from("student_class_enrollments")
        .select(`
            enrollment_id,
            student_id,
            class_id,
            academic_year_id,
            enrollment_status,
            enrolled_at,
            students (
                student_name,
                admission_no
            ),
            classes (
                grade,
                section,
                unit
            ),
            academic_years (
                year_name
            )
        `)
        .order("enrolled_at", { ascending: false });

    if (filters.student_id) {
        query = query.eq("student_id", filters.student_id);
    }

    if (filters.academic_year_id) {
        query = query.eq(
            "academic_year_id",
            filters.academic_year_id
        );
    }

    if (filters.class_id) {
        query = query.eq("class_id", filters.class_id);
    }

    const { data, error } = await query;

    if (error) {
        throw new Error(
            `Failed to retrieve enrollments: ${error.message}`
        );
    }

    return data || [];
}


// ============================================
// ALLOCATE STUDENT TO CLASS
// ============================================

async function allocateStudentToClass(supabase, enrollmentData) {

    const {
        student_id,
        class_id,
        academic_year_id
    } = enrollmentData || {};

    // 1. Validate required fields
    if (!student_id || !class_id || !academic_year_id) {
        throw new Error(
            "Student ID, Class ID and Academic Year ID are required."
        );
    }

    console.log("\n========== STUDENT ALLOCATION ==========");
    console.log("Student ID:", student_id);
    console.log("Class ID:", class_id);
    console.log("Academic Year ID:", academic_year_id);


    // 2. Check student
    const { data: student, error: studentError } = await supabase
        .from("students")
        .select("student_id, status")
        .eq("student_id", student_id)
        .maybeSingle();

    console.log("Student lookup:", {
        found: !!student,
        error: studentError?.message || null
    });

    if (studentError) {
        throw new Error(
            `Student lookup failed: ${studentError.message}`
        );
    }

    if (!student) {
        throw new Error(
            "Student not found or not visible under RLS."
        );
    }

    if (student.status !== "Active") {
        throw new Error(
            "Only active students can be allocated."
        );
    }


    // 3. Check class
    const { data: schoolClass, error: classError } = await supabase
        .from("classes")
        .select("class_id, grade, section, unit")
        .eq("class_id", class_id)
        .maybeSingle();

    console.log("Class lookup:", {
        found: !!schoolClass,
        error: classError?.message || null
    });

    if (classError) {
        throw new Error(
            `Class lookup failed: ${classError.message}`
        );
    }

    if (!schoolClass) {
        throw new Error(
            "Class not found or not visible under RLS."
        );
    }


    // 4. Academic year diagnostic
    console.log("\n--- ACADEMIC YEAR DIAGNOSTIC ---");

    // Check all academic years visible to this user
    const {
        data: visibleYears,
        error: visibleYearsError
    } = await supabase
        .from("academic_years")
        .select("academic_year_id, year_name, status");

    console.log(
        "Visible academic years:",
        visibleYears || []
    );

    console.log(
        "Visible years error:",
        visibleYearsError?.message || null
    );

    if (visibleYearsError) {
        throw new Error(
            `Academic year list failed: ${visibleYearsError.message}`
        );
    }

    // Check the specific requested academic year
    const {
        data: academicYear,
        error: yearError
    } = await supabase
        .from("academic_years")
        .select("academic_year_id, year_name, status")
        .eq("academic_year_id", academic_year_id)
        .maybeSingle();

    console.log(
        "Requested academic year:",
        academicYear
    );

    console.log(
        "Specific year lookup error:",
        yearError?.message || null
    );

    console.log("================================\n");

    if (yearError) {
        throw new Error(
            `Academic year lookup failed: ${yearError.message}`
        );
    }

    if (!academicYear) {
        throw new Error(
            "Academic year not found or not visible under RLS. " +
            "Check the Supabase project URL, JWT and academic year ID."
        );
    }


    // 5. Check existing active enrollment
    const {
        data: existingEnrollment,
        error: existingError
    } = await supabase
        .from("student_class_enrollments")
        .select("enrollment_id, enrollment_status")
        .eq("student_id", student_id)
        .eq("academic_year_id", academic_year_id)
        .eq("enrollment_status", "Active")
        .maybeSingle();

    if (existingError) {
        throw new Error(
            `Existing enrollment check failed: ${existingError.message}`
        );
    }

if (existingEnrollment) {
    throw createServiceError(
        "This student already has an active enrollment " +
        "for the selected academic year.",
        "23505"
    );
}


    // 6. Create enrollment
    console.log("Creating enrollment...");

    const { data, error } = await supabase
        .from("student_class_enrollments")
        .insert({
            student_id: student_id,
            class_id: class_id,
            academic_year_id: academic_year_id,
            enrollment_status: "Active"
        })
        .select(`
            enrollment_id,
            student_id,
            class_id,
            academic_year_id,
            enrollment_status,
            enrolled_at
        `)
        .maybeSingle();

    console.log("Enrollment insertion:", {
        returned: !!data,
        error: error?.message || null,
        errorCode: error?.code || null
    });

    if (error) {
        if (error.code === "23505") {
            throw new Error(
                "Duplicate enrollment: this student already has " +
                "an active class enrollment for this academic year."
            );
        }

        throw new Error(
            `Enrollment creation failed: ${error.message}`
        );
    }

    if (!data) {
        throw new Error(
            "Enrollment was not returned by Supabase. " +
            "Check the student_class_enrollments SELECT RLS policy " +
            "before retrying."
        );
    }

    console.log("Enrollment created:", data.enrollment_id);
    console.log("========== ALLOCATION COMPLETE ==========\n");

    return data;
}


// ============================================
// UPDATE ENROLLMENT STATUS
// ============================================

async function updateEnrollmentStatus(
    supabase,
    enrollmentId,
    status
) {

    const allowedStatuses = [
    "Active",
    "Completed",
    "Transferred"
    ];

    if (!enrollmentId || !status) {
        throw new Error(
            "Enrollment ID and status are required."
        );
    }

    if (!allowedStatuses.includes(status)) {
        throw new Error(
            "Invalid enrollment status. Use Active or Completed."
        );
    }

    const { data, error } = await supabase
        .from("student_class_enrollments")
        .update({
            enrollment_status: status
        })
        .eq("enrollment_id", enrollmentId)
        .select()
        .maybeSingle();

    if (error) {
        throw new Error(
            `Enrollment status update failed: ${error.message}`
        );
    }

    if (!data) {
        throw new Error(
            "Enrollment not found or update not permitted under RLS."
        );
    }

    return data;
}


// ============================================
// EXPORT FUNCTIONS
// ============================================

module.exports = {
    getStudentEnrollments,
    allocateStudentToClass,
    updateEnrollmentStatus
};
