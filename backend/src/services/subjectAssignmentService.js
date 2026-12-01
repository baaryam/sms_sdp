
 // src/services/subjectAssignmentService.js

// ============================================
// GET ALL ASSIGNMENTS WITH OPTIONAL FILTERS
// ============================================

async function getAssignments(supabase, filters = {}) {
    let query = supabase
        .from("subject_assignments")
        .select(`
            assignment_id,
            teacher_id,
            subject_id,
            class_id,
            academic_year_id,
            status,
            created_at,
            teachers (
                teacher_id,
                staff (
                    staff_name,
                    contact
                )
            ),
            subjects (
                subject_name,
                subject_code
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
        .order("created_at", { ascending: false });

    if (filters.teacher_id) {
        query = query.eq("teacher_id", filters.teacher_id);
    }

    if (filters.subject_id) {
        query = query.eq("subject_id", filters.subject_id);
    }

    if (filters.class_id) {
        query = query.eq("class_id", filters.class_id);
    }

    if (filters.academic_year_id) {
        query = query.eq(
            "academic_year_id",
            filters.academic_year_id
        );
    }

    if (filters.status) {
        query = query.eq("status", filters.status);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }

    return data || [];
}


// ============================================
// GET ONE ASSIGNMENT
// ============================================

async function getAssignmentById(supabase, assignmentId) {
    const { data, error } = await supabase
        .from("subject_assignments")
        .select(`
            assignment_id,
            teacher_id,
            subject_id,
            class_id,
            academic_year_id,
            status,
            created_at,
            teachers (
                teacher_id,
                staff (
                    staff_name,
                    contact
                )
            ),
            subjects (
                subject_name,
                subject_code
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
        .eq("assignment_id", assignmentId)
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!data) {
        throw new Error("Assignment not found or access denied.");
    }

    return data;
}


// ============================================
// VALIDATE ASSIGNMENT REFERENCES
// ============================================

async function validateAssignmentReferences(
    supabase,
    assignmentData
) {
    const {
        teacher_id,
        subject_id,
        class_id,
        academic_year_id
    } = assignmentData;

    // Check teacher
    const { data: teacher, error: teacherError } = await supabase
        .from("teachers")
        .select("teacher_id")
        .eq("teacher_id", teacher_id)
        .maybeSingle();

    if (teacherError) {
        throw teacherError;
    }

    if (!teacher) {
        throw new Error("Teacher not found or not visible under RLS.");
    }

    // Check subject
    const { data: subject, error: subjectError } = await supabase
        .from("subjects")
        .select("subject_id, status")
        .eq("subject_id", subject_id)
        .maybeSingle();

    if (subjectError) {
        throw subjectError;
    }

    if (!subject) {
        throw new Error("Subject not found or not visible under RLS.");
    }

    if (subject.status !== "Active") {
        throw new Error("Only active subjects can be assigned.");
    }

    // Check class
    const { data: schoolClass, error: classError } = await supabase
        .from("classes")
        .select("class_id")
        .eq("class_id", class_id)
        .maybeSingle();

    if (classError) {
        throw classError;
    }

    if (!schoolClass) {
        throw new Error("Class not found or not visible under RLS.");
    }

    // Check academic year
    const { data: academicYear, error: yearError } = await supabase
        .from("academic_years")
        .select("academic_year_id, year_name")
        .eq("academic_year_id", academic_year_id)
        .maybeSingle();

    if (yearError) {
        throw yearError;
    }

    if (!academicYear) {
        throw new Error(
            "Academic year not found or not visible under RLS."
        );
    }
}


// ============================================
// CREATE ASSIGNMENT
// ============================================

async function createAssignment(supabase, assignmentData) {
    const {
        teacher_id,
        subject_id,
        class_id,
        academic_year_id
    } = assignmentData || {};

    if (!teacher_id || !subject_id || !class_id || !academic_year_id) {
        throw new Error(
            "Teacher ID, Subject ID, Class ID and Academic Year ID are required."
        );
    }

    await validateAssignmentReferences(supabase, {
        teacher_id,
        subject_id,
        class_id,
        academic_year_id
    });

    const { data, error } = await supabase
        .from("subject_assignments")
        .insert({
            teacher_id,
            subject_id,
            class_id,
            academic_year_id,
            status: "Active"
        })
        .select()
        .single();

    if (error) {
        if (error.code === "23505") {
            const duplicateError = new Error(
                "This teacher is already assigned to this subject, " +
                "class and academic year. The unique constraint also " +
                "prevents recreating an inactive assignment."
            );

            duplicateError.code = "23505";
            throw duplicateError;
        }

        throw error;
    }

    return data;
}


// ============================================
// UPDATE ASSIGNMENT
// ============================================

async function updateAssignment(
    supabase,
    assignmentId,
    updates = {}
) {
    const allowedFields = [
        "teacher_id",
        "subject_id",
        "class_id",
        "academic_year_id",
        "status"
    ];

    const updateData = {};

    for (const field of allowedFields) {
        if (updates[field] !== undefined) {
            updateData[field] = updates[field];
        }
    }

    if (Object.keys(updateData).length === 0) {
        throw new Error("No valid assignment fields provided.");
    }

    if (
        updateData.status !== undefined &&
        !["Active", "Inactive"].includes(updateData.status)
    ) {
        throw new Error("Status must be Active or Inactive.");
    }

    // Get existing assignment
    const { data: existing, error: existingError } = await supabase
        .from("subject_assignments")
        .select(`
            assignment_id,
            teacher_id,
            subject_id,
            class_id,
            academic_year_id
        `)
        .eq("assignment_id", assignmentId)
        .maybeSingle();

    if (existingError) {
        throw existingError;
    }

    if (!existing) {
        throw new Error("Assignment not found or access denied.");
    }

    // Validate the complete resulting combination if any
    // reference field is being changed.
    const referenceFields = [
        "teacher_id",
        "subject_id",
        "class_id",
        "academic_year_id"
    ];

    const referencesChanged = referenceFields.some(
        field => updateData[field] !== undefined
    );

    if (referencesChanged) {
        await validateAssignmentReferences(supabase, {
            teacher_id:
                updateData.teacher_id || existing.teacher_id,

            subject_id:
                updateData.subject_id || existing.subject_id,

            class_id:
                updateData.class_id || existing.class_id,

            academic_year_id:
                updateData.academic_year_id ||
                existing.academic_year_id
        });
    }

    // Update assignment
    const { data, error } = await supabase
        .from("subject_assignments")
        .update(updateData)
        .eq("assignment_id", assignmentId)
        .select()
        .maybeSingle();

    if (error) {
        if (error.code === "23505") {
            const duplicateError = new Error(
                "Another assignment already uses this teacher, " +
                "subject, class and academic year combination."
            );

            duplicateError.code = "23505";
            throw duplicateError;
        }

        throw error;
    }

    if (!data) {
        throw new Error("Assignment update was not permitted.");
    }

    return data;
}


// ============================================
// DEACTIVATE ASSIGNMENT
// ============================================

async function deactivateAssignment(supabase, assignmentId) {
    const { data, error } = await supabase
        .from("subject_assignments")
        .update({
            status: "Inactive"
        })
        .eq("assignment_id", assignmentId)
        .eq("status", "Active")
        .select()
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!data) {
        throw new Error(
            "Active assignment not found or deactivation not permitted."
        );
    }

    return data;
}


// ============================================
// EXPORT SERVICE FUNCTIONS
// ============================================

module.exports = {
    getAssignments,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    deactivateAssignment
};
