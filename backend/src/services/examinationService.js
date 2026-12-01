
const getAuthenticatedUserId = async (supabase) => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;
  if (!user) throw new Error("Authenticated user not found");

  return user.id;
};

const validateExamContext = async (
  supabase,
  assignmentId,
  academicTermId,
  academicYearId
) => {
  // Verify that the subject assignment belongs to the selected year.
  const { data: assignment, error: assignmentError } =
    await supabase
      .from("subject_assignments")
      .select("assignment_id, academic_year_id, status")
      .eq("assignment_id", assignmentId)
      .eq("academic_year_id", academicYearId)
      .single();

  if (assignmentError) {
    if (assignmentError.code === "PGRST116") {
      throw new Error(
        "Subject assignment does not exist for this academic year"
      );
    }
    throw assignmentError;
  }

  if (assignment.status !== "Active") {
    throw new Error("Examinations require an active subject assignment");
  }

  // Verify that the academic term belongs to the selected year.
  const { data: term, error: termError } = await supabase
    .from("academic_terms")
    .select("academic_term_id, academic_year_id")
    .eq("academic_term_id", academicTermId)
    .eq("academic_year_id", academicYearId)
    .single();

  if (termError) {
    if (termError.code === "PGRST116") {
      throw new Error(
        "Academic term does not belong to the selected academic year"
      );
    }
    throw termError;
  }

  return { assignment, term };
};

const validateExamPayload = (payload) => {
  if (
    !payload.assignment_id ||
    !payload.academic_term_id ||
    !payload.academic_year_id ||
    !payload.examination_name ||
    !payload.examination_date ||
    payload.total_marks == null
  ) {
    throw new Error(
      "assignment_id, academic_term_id, academic_year_id, examination_name, examination_date and total_marks are required"
    );
  }

  const totalMarks = Number(payload.total_marks);

  if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
    throw new Error("total_marks must be greater than 0");
  }

  const allowedStatuses = ["Draft", "Active", "Completed"];

  if (
    payload.status !== undefined &&
    !allowedStatuses.includes(payload.status)
  ) {
    throw new Error(
      "status must be Draft, Active or Completed"
    );
  }

  return totalMarks;
};

// Create examination
const createExamination = async (supabase, payload) => {
  const totalMarks = validateExamPayload(payload);

  await validateExamContext(
    supabase,
    payload.assignment_id,
    payload.academic_term_id,
    payload.academic_year_id
  );

  const userId = await getAuthenticatedUserId(supabase);

  const { data, error } = await supabase
    .from("examinations")
    .insert({
      assignment_id: payload.assignment_id,
      academic_term_id: payload.academic_term_id,
      academic_year_id: payload.academic_year_id,
      examination_name: payload.examination_name.trim(),
      examination_date: payload.examination_date,
      total_marks: totalMarks,
      status: payload.status || "Draft",
      created_by: userId,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
};

// Get all examinations with optional filters
const getExaminations = async (supabase, filters = {}) => {
  let query = supabase
    .from("examinations")
    .select("*")
    .order("examination_date", { ascending: true });

  if (filters.assignment_id) {
    query = query.eq("assignment_id", filters.assignment_id);
  }

  if (filters.academic_term_id) {
    query = query.eq(
      "academic_term_id",
      filters.academic_term_id
    );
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

  if (error) throw error;

  return data;
};

// Get examination by ID
const getExaminationById = async (supabase, examinationId) => {
  const { data, error } = await supabase
    .from("examinations")
    .select("*")
    .eq("examination_id", examinationId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      throw new Error("Examination not found");
    }
    throw error;
  }

  return data;
};

// Update examination
const updateExamination = async (
  supabase,
  examinationId,
  payload
) => {
  const current = await getExaminationById(
    supabase,
    examinationId
  );

  const updated = {
    assignment_id:
      payload.assignment_id ?? current.assignment_id,
    academic_term_id:
      payload.academic_term_id ?? current.academic_term_id,
    academic_year_id:
      payload.academic_year_id ?? current.academic_year_id,
    examination_name:
      payload.examination_name !== undefined
        ? payload.examination_name.trim()
        : current.examination_name,
    examination_date:
      payload.examination_date ?? current.examination_date,
    total_marks:
      payload.total_marks ?? current.total_marks,
    status: payload.status ?? current.status,
  };

  const totalMarks = Number(updated.total_marks);

  if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
    throw new Error("total_marks must be greater than 0");
  }

  if (!updated.examination_name) {
    throw new Error("examination_name is required");
  }

  const allowedStatuses = ["Draft", "Active", "Completed"];

  if (!allowedStatuses.includes(updated.status)) {
    throw new Error(
      "status must be Draft, Active or Completed"
    );
  }

  await validateExamContext(
    supabase,
    updated.assignment_id,
    updated.academic_term_id,
    updated.academic_year_id
  );

  const { data, error } = await supabase
    .from("examinations")
    .update({
      ...updated,
      total_marks: totalMarks,
    })
    .eq("examination_id", examinationId)
    .select()
    .single();

  if (error) throw error;

  return data;
};

// Delete examination
const deleteExamination = async (supabase, examinationId) => {
  const { error } = await supabase
    .from("examinations")
    .delete()
    .eq("examination_id", examinationId);

  if (error) throw error;

  return {
    message: "Examination deleted successfully",
  };
};

module.exports = {
  createExamination,
  getExaminations,
  getExaminationById,
  updateExamination,
  deleteExamination,
};
