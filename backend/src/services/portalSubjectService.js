function createPortalError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}


const getStudentRecord = async (supabase, userId) => {
  const { data, error } = await supabase
    .from("students")
    .select("student_id, student_name, admission_no")
    .eq("user_id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
        throw createPortalError(
            "Student record not found.",
            404
        );
    }

    throw error;
}
  return data;
};

const getActiveClassEnrollments = async (supabase, studentId) => {
  const { data, error } = await supabase
    .from("student_class_enrollments")
    .select("enrollment_id, class_id, academic_year_id")
    .eq("student_id", studentId)
    .eq("enrollment_status", "Active");

  if (error) {
    if (error.code === "PGRST116") {
        throw createPortalError(
            "Student record not found.",
            404
        );
    }

    throw error;
}
  return data || [];
};

const getSubjectsForClassEnrollments = async (
  supabase,
  classEnrollments
) => {
  if (!classEnrollments.length) return [];

  const enrollmentIds = classEnrollments.map(
    (item) => item.enrollment_id
  );

  const { data: enrollments, error: enrollmentError } = await supabase
    .from("student_subject_enrollments")
    .select(
      "subject_enrollment_id, enrollment_id, assignment_id, class_id, academic_year_id, enrollment_status, enrolled_at"
    )
    .in("enrollment_id", enrollmentIds)
    .eq("enrollment_status", "Active");

  if (enrollmentError) throw enrollmentError;
  if (!enrollments || !enrollments.length) return [];

  const assignmentIds = [
    ...new Set(enrollments.map((item) => item.assignment_id))
  ];

  const { data: assignments, error: assignmentError } = await supabase
    .from("subject_assignments")
    .select("assignment_id, subject_id, class_id, academic_year_id")
    .in("assignment_id", assignmentIds);

  if (assignmentError) throw assignmentError;

  const subjectIds = [
    ...new Set((assignments || []).map((item) => item.subject_id))
  ];

  const { data: subjects, error: subjectError } = await supabase
    .from("subjects")
    .select("subject_id, subject_name, subject_code")
    .in("subject_id", subjectIds);

  if (subjectError) throw subjectError;

  const assignmentMap = new Map(
    (assignments || []).map((item) => [item.assignment_id, item])
  );

  const subjectMap = new Map(
    (subjects || []).map((item) => [item.subject_id, item])
  );

  return enrollments.map((enrollment) => {
    const assignment = assignmentMap.get(enrollment.assignment_id);
    const subject = assignment
      ? subjectMap.get(assignment.subject_id)
      : null;

    return {
      ...enrollment,
      subject: subject || null
    };
  });
};

const getMyStudentSubjects = async (supabase, userId) => {
  const student = await getStudentRecord(supabase, userId);

  const classEnrollments = await getActiveClassEnrollments(
    supabase,
    student.student_id
  );

  const subjects = await getSubjectsForClassEnrollments(
    supabase,
    classEnrollments
  );

  return {
    student,
    subjects
  };
};

const getMyChildrenSubjects = async (supabase, userId) => {
  const { data: parent, error: parentError } = await supabase
    .from("parents")
    .select("parent_id, parent_name")
    .eq("user_id", userId)
    .single();

  if (parentError) throw parentError;

  const { data: links, error: linkError } = await supabase
    .from("parent_student")
    .select("student_id, relationship")
    .eq("parent_id", parent.parent_id);

  if (linkError) throw linkError;

  if (!links || !links.length) {
    return {
      parent,
      children: []
    };
  }

  const studentIds = links.map((item) => item.student_id);

  const { data: students, error: studentError } = await supabase
    .from("students")
    .select("student_id, student_name, admission_no")
    .in("student_id", studentIds);

  if (studentError) throw studentError;

  const linkMap = new Map(
    links.map((item) => [item.student_id, item.relationship])
  );

  const children = [];

  for (const student of students || []) {
    const classEnrollments = await getActiveClassEnrollments(
      supabase,
      student.student_id
    );

    const subjects = await getSubjectsForClassEnrollments(
      supabase,
      classEnrollments
    );

    children.push({
      ...student,
      relationship: linkMap.get(student.student_id),
      subjects
    });
  }

  return {
    parent,
    children
  };
};

module.exports = {
  getMyStudentSubjects,
  getMyChildrenSubjects
};
