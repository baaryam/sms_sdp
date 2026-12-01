
const getUserId = async (supabase) => {
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Unable to identify authenticated user");
  }

  return user.id;
};

const createExaminationResult = async (supabase, payload) => {
  const userId = await getUserId(supabase);

  const {
    examination_id,
    student_id,
    marks_obtained
  } = payload;

  if (!examination_id || !student_id || marks_obtained === undefined) {
    throw new Error(
      "examination_id, student_id and marks_obtained are required"
    );
  }

  const marks = Number(marks_obtained);

  if (!Number.isFinite(marks) || marks < 0) {
    throw new Error("Marks must be a valid number greater than or equal to 0");
  }

  // Get examination details
  const { data: examination, error: examError } = await supabase
    .from("examinations")
    .select(`
      examination_id,
      assignment_id,
      academic_year_id,
      total_marks,
      status
    `)
    .eq("examination_id", examination_id)
    .single();

  if (examError || !examination) {
    throw new Error("Examination not found");
  }

  if (examination.status !== "Active") {
    throw new Error("Marks can only be entered for Active examinations");
  }

  if (marks > Number(examination.total_marks)) {
    throw new Error(
      `Marks cannot exceed ${examination.total_marks}`
    );
  }

  // Confirm student is enrolled in the examination's subject
 const { data: enrollment, error: enrollmentError } = await supabase
  .from("student_subject_enrollments")
  .select(`
    class_enrollment_id,
    student_class_enrollments!inner(
      enrollment_id,
      student_id,
      enrollment_status
    )
  `)
  .eq("assignment_id", examination.assignment_id)
  .eq("academic_year_id", examination.academic_year_id)
  .eq("enrollment_status", "Active")
  .eq("student_class_enrollments.student_id", student_id)
  .eq("student_class_enrollments.enrollment_status", "Active")
  .maybeSingle();

if (enrollmentError) {
  throw enrollmentError;
}

if (!enrollment) {
  throw new Error(
    "Student is not actively enrolled in this examination's subject"
  );
}

  // Insert result as Draft
  const { data, error } = await supabase
    .from("examination_results")
    .insert({
      examination_id,
      student_id,
      entered_by: userId,
      marks_obtained: marks,
      status: "Draft"
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("A result already exists for this student and examination");
    }

    throw error;
  }

  return data;
};



const updateExaminationResult = async (
  supabase,
  resultId,
  payload
) => {
  const userId = await getUserId(supabase);

  const marks = Number(payload.marks_obtained);

  if (
    payload.marks_obtained === undefined ||
    !Number.isFinite(marks) ||
    marks < 0
  ) {
    throw new Error(
      "Marks must be a valid number greater than or equal to 0"
    );
  }

  // Get the existing result, including its creator
  const {
    data: existingResult,
    error: resultError
  } = await supabase
    .from("examination_results")
    .select(`
      result_id,
      examination_id,
      entered_by,
      status,
      examinations (
        total_marks,
        status
      )
    `)
    .eq("result_id", resultId)
    .single();

  if (resultError || !existingResult) {
    throw new Error("Examination result not found");
  }

  // Get authenticated user's profile
  const {
    data: profile,
    error: profileError
  } = await supabase
    .from("user_profiles")
    .select("role_id")
    .eq("user_id", userId)
    .single();

  if (profileError || !profile) {
    throw new Error("User profile not found");
  }

  // Get authenticated user's role
  const {
    data: role,
    error: roleError
  } = await supabase
    .from("roles")
    .select("role_name")
    .eq("role_id", profile.role_id)
    .single();

  if (roleError || !role) {
    throw new Error("User role not found");
  }

  
  // Admin can update any Draft result.
  // Teacher can update only results they entered.
  if (
    role.role_name !== "Admin" &&
    existingResult.entered_by !== userId
  ) {
    throw new Error(
      "You are not authorized to update this examination result"
    );
  }

  // Only Draft results can be updated
  if (existingResult.status !== "Draft") {
    throw new Error("Only Draft results can be updated");
  }

  // Validate marks against examination total
  const totalMarks = Number(
    existingResult.examinations.total_marks
  );

  if (marks > totalMarks) {
    throw new Error(`Marks cannot exceed ${totalMarks}`);
  }

  // Update the Draft result
  const {
    data,
    error
  } = await supabase
    .from("examination_results")
    .update({
      marks_obtained: marks,
      updated_at: new Date().toISOString()
    })
    .eq("result_id", resultId)
    .eq("status", "Draft")
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

// Function to publish an examination result

const publishExaminationResult = async (supabase, resultId) => {
  await getUserId(supabase);

  // Find the existing result
  const { data: existingResult, error: resultError } = await supabase
    .from("examination_results")
    .select("result_id, status")
    .eq("result_id", resultId)
    .single();

  if (resultError || !existingResult) {
    throw new Error("Examination result not found");
  }

  if (existingResult.status !== "Draft") {
    throw new Error("Only Draft results can be published");
  }

  // Publish the result
  const { data, error } = await supabase
    .from("examination_results")
    .update({
      status: "Published",
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    .eq("result_id", resultId)
    .eq("status", "Draft")
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};


const getStudentPublishedResults = async (supabase) => {
  const userId = await getUserId(supabase);

  // Find the student profile linked to this login
  const { data: student, error: studentError } = await supabase
    .from("students")
    .select("student_id")
    .eq("user_id", userId)
    .single();

  if (studentError || !student) {
    throw new Error("Student profile not found");
  }

  // Return only published results belonging to this student
  const { data, error } = await supabase
    .from("examination_results")
    .select(`
      result_id,
      examination_id,
      student_id,
      marks_obtained,
      status,
      published_at,
      examinations (
        examination_name,
        examination_date,
        total_marks,
        academic_year_id,
        academic_term_id
      )
    `)
    .eq("student_id", student.student_id)
    .eq("status", "Published")
    .order("published_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};


const getParentPublishedResults = async (supabase) => {
  const userId = await getUserId(supabase);

  // Find the parent profile linked to this login
  const { data: parent, error: parentError } = await supabase
    .from("parents")
    .select("parent_id")
    .eq("user_id", userId)
    .single();

  if (parentError || !parent) {
    throw new Error("Parent profile not found");
  }

  // Find only children linked to this parent
  const { data: links, error: linksError } = await supabase
    .from("parent_student")
    .select("student_id")
    .eq("parent_id", parent.parent_id);

  if (linksError) {
    throw linksError;
  }

  const studentIds = (links || []).map((link) => link.student_id);

  if (studentIds.length === 0) {
    return [];
  }

  // Return published results for linked children only
  const { data, error } = await supabase
    .from("examination_results")
    .select(`
      result_id,
      examination_id,
      student_id,
      marks_obtained,
      status,
      published_at,
      examinations (
        examination_name,
        examination_date,
        total_marks,
        academic_year_id,
        academic_term_id
      )
    `)
    .in("student_id", studentIds)
    .eq("status", "Published")
    .order("published_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};


module.exports = {
  createExaminationResult,
  updateExaminationResult,
  publishExaminationResult,
  getStudentPublishedResults,
  getParentPublishedResults
};
