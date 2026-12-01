function createServiceError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}


const getEnrollments = async (supabase, filters = {}) => {
  let query = supabase
    .from("student_subject_enrollments")
    .select("*")
    .order("enrolled_at", { ascending: false });

  if (filters.enrollment_id) {
    query = query.eq(
      "enrollment_id",
      filters.enrollment_id
    );
  }

  if (filters.assignment_id) {
    query = query.eq("assignment_id", filters.assignment_id);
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

  if (filters.enrollment_status) {
    query = query.eq(
      "enrollment_status",
      filters.enrollment_status
    );
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data;
};

const getEnrollmentById = async (supabase, enrollmentId) => {
  const { data, error } = await supabase
    .from("student_subject_enrollments")
    .select("*")
    .eq("subject_enrollment_id", enrollmentId)
    .single();

  if (error) {
    throw error;
  }

  return data;
};

const createEnrollment = async (
  supabase,
  enrollmentData,
  adminUserId
) => {
  const {
    enrollment_id,
    assignment_id
} = enrollmentData || {};

  if (!enrollment_id || !assignment_id) {
    const error = new Error(
      "enrollment_id and assignment_id are required."
    );
    error.statusCode = 400;
    throw error;
  }

  // Check the student's class enrollment
  const { data: classEnrollment, error: classError } = await supabase
    .from("student_class_enrollments")
    .select(
      "enrollment_id, student_id, class_id, academic_year_id, enrollment_status"
    )
    .eq("enrollment_id", enrollment_id)
    .single();

  if (classError || !classEnrollment) {
    const error = new Error(
      "Student class enrollment not found."
    );
    error.statusCode = 404;
    throw error;
  }

  if (classEnrollment.enrollment_status !== "Active") {
    const error = new Error(
      "Student does not have an active class enrollment."
    );
    error.statusCode = 400;
    throw error;
  }

  // Check the subject assignment
  const { data: assignment, error: assignmentError } = await supabase
    .from("subject_assignments")
    .select(
      "assignment_id, class_id, academic_year_id, status"
    )
    .eq("assignment_id", assignment_id)
    .single();

  if (assignmentError || !assignment) {
    const error = new Error(
      "Subject assignment not found."
    );
    error.statusCode = 404;
    throw error;
  }

  if (assignment.status !== "Active") {
    const error = new Error(
      "Subject assignment is inactive."
    );
    error.statusCode = 400;
    throw error;
  }

  // Verify class and academic year match
  if (
    classEnrollment.class_id !== assignment.class_id ||
    classEnrollment.academic_year_id !== assignment.academic_year_id
  ) {
    const error = new Error(
      "Subject assignment does not match the student's class and academic year."
    );
    error.statusCode = 400;
    throw error;
  }

  // Create the enrollment
  const { data, error } = await supabase
    .from("student_subject_enrollments")
    .insert({
      enrollment_id,
      assignment_id,
      class_id: classEnrollment.class_id,
      academic_year_id: classEnrollment.academic_year_id,
      enrolled_by: adminUserId,
      enrollment_status: "Active"
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
        throw createServiceError(
            "This student already has an active enrollment for this subject.",
            409
        );
    }

    throw error;
}

  return data;
};

async function updateEnrollmentStatus(
  supabase,
  enrollmentId,
  enrollmentStatus
) {
  const allowedStatuses = ["Active", "Inactive", "Completed"];

  if (!allowedStatuses.includes(enrollmentStatus)) {
    throw createServiceError(
        "Invalid enrollment status.",
        400
    );
  }

  const { data, error } = await supabase
    .from("student_subject_enrollments")
    .update({
      enrollment_status: enrollmentStatus,
      updated_at: new Date().toISOString()
    })
    .eq("subject_enrollment_id", enrollmentId)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw createServiceError(
        "This student already has an active enrollment for this subject.",
        409
      );
    }

    throw error;
  }

  return data;
}

async function deactivateEnrollment(supabase, enrollmentId) {
  return updateEnrollmentStatus(
    supabase,
    enrollmentId,
    "Inactive"
  );
}

module.exports = {
  getEnrollments,
  getEnrollmentById,
  createEnrollment,
  updateEnrollmentStatus,
  deactivateEnrollment
};
