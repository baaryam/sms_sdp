
const getAssignment = async (supabase, assignmentId) => {
  const { data, error } = await supabase
    .from("subject_assignments")
    .select(
      "assignment_id, teacher_id, subject_id, class_id, academic_year_id, status"
    )
    .eq("assignment_id", assignmentId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      throw new Error("Subject assignment not found");
    }
    throw error;
  }

  if (data.status !== "Active") {
    throw new Error("Only active subject assignments can be scheduled");
  }

  return data;
};

const checkConflict = async (
  supabase,
  assignment,
  dayOfWeek,
  startTime,
  endTime,
  room = null,
  excludeTimetableId = null
) => {
  // Find assignments for the same teacher in this academic year.
  const { data: teacherAssignments, error: teacherError } =
    await supabase
      .from("subject_assignments")
      .select("assignment_id")
      .eq("teacher_id", assignment.teacher_id)
      .eq("academic_year_id", assignment.academic_year_id);

  if (teacherError) throw teacherError;

  // Find assignments for the same class in this academic year.
  const { data: classAssignments, error: classError } = await supabase
    .from("subject_assignments")
    .select("assignment_id")
    .eq("class_id", assignment.class_id)
    .eq("academic_year_id", assignment.academic_year_id);

  if (classError) throw classError;

  const assignmentIds = [
    ...new Set([
      ...(teacherAssignments || []).map((item) => item.assignment_id),
      ...(classAssignments || []).map((item) => item.assignment_id),
    ]),
  ];

  if (assignmentIds.length === 0) return;

  let query = supabase
    .from("timetables")
    .select("timetable_id, assignment_id, start_time, end_time, room")
    .in("assignment_id", assignmentIds)
    .eq("day_of_week", dayOfWeek);

  if (excludeTimetableId) {
    query = query.neq("timetable_id", excludeTimetableId);
  }

  const { data: existingEntries, error } = await query;

  if (error) throw error;

  const toMinutes = (time) => {
    const [hours, minutes, seconds = "0"] = time.split(":");
    return (
      Number(hours) * 60 +
      Number(minutes) +
      Number(seconds.split(".")[0]) / 60
    );
  };

  const newStart = toMinutes(startTime);
  const newEnd = toMinutes(endTime);

  const conflict = (existingEntries || []).find((entry) => {
    const existingStart = toMinutes(entry.start_time);
    const existingEnd = toMinutes(entry.end_time);

    return existingStart < newEnd && existingEnd > newStart;
  });

  if (conflict) {
    throw new Error(
      `Timetable conflict detected with existing entry ${conflict.timetable_id}`
    );
  }
};

const createTimetable = async (supabase, payload) => {
  const {
    assignment_id,
    day_of_week,
    start_time,
    end_time,
    room = null,
  } = payload;

  if (!assignment_id || day_of_week == null || !start_time || !end_time) {
    throw new Error(
      "assignment_id, day_of_week, start_time and end_time are required"
    );
  }

  const day = Number(day_of_week);

  if (!Number.isInteger(day) || day < 1 || day > 7) {
    throw new Error("day_of_week must be between 1 and 7");
  }

  if (end_time <= start_time) {
    throw new Error("end_time must be later than start_time");
  }

  const assignment = await getAssignment(supabase, assignment_id);

  await checkConflict(
    supabase,
    assignment,
    day,
    start_time,
    end_time,
    room
  );

  const { data, error } = await supabase
    .from("timetables")
    .insert({
      assignment_id,
      day_of_week: day,
      start_time,
      end_time,
      room,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
};


const getTimetables = async (supabase, filters = {}) => {
  let assignmentIds = null;

  // Filter assignments by class or academic year
  if (filters.class_id || filters.academic_year_id) {
    let assignmentQuery = supabase
      .from("subject_assignments")
      .select("assignment_id");

    if (filters.class_id) {
      assignmentQuery = assignmentQuery.eq(
        "class_id",
        filters.class_id
      );
    }

    if (filters.academic_year_id) {
      assignmentQuery = assignmentQuery.eq(
        "academic_year_id",
        filters.academic_year_id
      );
    }

    const { data: assignments, error: assignmentError } =
      await assignmentQuery;

    if (assignmentError) throw assignmentError;

    assignmentIds = (assignments || []).map(
      (item) => item.assignment_id
    );

    if (assignmentIds.length === 0) {
      return [];
    }
  }

  let query = supabase
    .from("timetables")
    .select("*")
    .order("day_of_week", { ascending: true })
    .order("start_time", { ascending: true });

  if (filters.day_of_week != null) {
    const day = Number(filters.day_of_week);

    if (!Number.isInteger(day) || day < 1 || day > 7) {
      throw new Error("day_of_week must be between 1 and 7");
    }

    query = query.eq("day_of_week", day);
  }

  if (filters.assignment_id) {
    query = query.eq("assignment_id", filters.assignment_id);
  }

  if (assignmentIds) {
    query = query.in("assignment_id", assignmentIds);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
};


const getTimetableById = async (supabase, timetableId) => {
  const { data, error } = await supabase
    .from("timetables")
    .select("*")
    .eq("timetable_id", timetableId)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      throw new Error("Timetable entry not found");
    }
    throw error;
  }

  return data;
};

const updateTimetable = async (
  supabase,
  timetableId,
  payload
) => {
  const current = await getTimetableById(supabase, timetableId);

  const updated = {
    assignment_id: payload.assignment_id ?? current.assignment_id,
    day_of_week: payload.day_of_week ?? current.day_of_week,
    start_time: payload.start_time ?? current.start_time,
    end_time: payload.end_time ?? current.end_time,
    room: payload.room !== undefined ? payload.room : current.room,
  };

  const day = Number(updated.day_of_week);

  if (!Number.isInteger(day) || day < 1 || day > 7) {
    throw new Error("day_of_week must be between 1 and 7");
  }

  if (updated.end_time <= updated.start_time) {
    throw new Error("end_time must be later than start_time");
  }

  const assignment = await getAssignment(
    supabase,
    updated.assignment_id
  );

  await checkConflict(
    supabase,
    assignment,
    day,
    updated.start_time,
    updated.end_time,
    updated.room,
    timetableId
  );

  const { data, error } = await supabase
    .from("timetables")
    .update({
      ...updated,
      day_of_week: day,
      updated_at: new Date().toISOString(),
    })
    .eq("timetable_id", timetableId)
    .select()
    .single();

  if (error) throw error;

  return data;
};

const deleteTimetable = async (supabase, timetableId) => {
  const { error } = await supabase
    .from("timetables")
    .delete()
    .eq("timetable_id", timetableId);

  if (error) throw error;

  return { message: "Timetable entry deleted successfully" };
};


const getAuthenticatedUserId = async (supabase) => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;
  if (!user) throw new Error("Authenticated user not found");

  return user.id;
};

const getTimetableForAssignments = async (
  supabase,
  assignmentIds,
  extra = {}
) => {
  if (!assignmentIds || assignmentIds.length === 0) {
    return [];
  }

  const { data: timetableEntries, error: timetableError } =
    await supabase
      .from("timetables")
      .select("*")
      .in("assignment_id", assignmentIds)
      .order("day_of_week", { ascending: true })
      .order("start_time", { ascending: true });

  if (timetableError) throw timetableError;

  const { data: assignments, error: assignmentError } =
    await supabase
      .from("subject_assignments")
      .select("*")
      .in("assignment_id", assignmentIds);

  if (assignmentError) throw assignmentError;

  const assignmentMap = new Map(
    (assignments || []).map((assignment) => [
      assignment.assignment_id,
      assignment,
    ])
  );

  return (timetableEntries || []).map((entry) => ({
    ...entry,
    assignment: assignmentMap.get(entry.assignment_id) || null,
    ...extra,
  }));
};

// Teacher's own timetable
const getTeacherPortalTimetable = async (supabase) => {
  const userId = await getAuthenticatedUserId(supabase);

  const { data: staff, error: staffError } = await supabase
    .from("staff")
    .select("staff_id")
    .eq("user_id", userId)
    .single();

  if (staffError) throw staffError;

  const { data: teacher, error: teacherError } = await supabase
    .from("teachers")
    .select("teacher_id")
    .eq("staff_id", staff.staff_id)
    .single();

  if (teacherError) throw teacherError;

  const { data: assignments, error: assignmentError } = await supabase
    .from("subject_assignments")
    .select("assignment_id")
    .eq("teacher_id", teacher.teacher_id)
    .eq("status", "Active");

  if (assignmentError) throw assignmentError;

  const assignmentIds = (assignments || []).map(
    (item) => item.assignment_id
  );

  return getTimetableForAssignments(supabase, assignmentIds);
};

// Student's own timetable

const getStudentPortalTimetable = async (supabase) => {
  const userId = await getAuthenticatedUserId(supabase);

  // Get the student record linked to the authenticated user
  const { data: student, error: studentError } = await supabase
    .from("students")
    .select("student_id")
    .eq("user_id", userId)
    .single();

  if (studentError) throw studentError;

  // Get the student's active class enrollments
  // The primary key in student_class_enrollments is enrollment_id
  const { data: classEnrollments, error: classError } = await supabase
    .from("student_class_enrollments")
    .select("enrollment_id")
    .eq("student_id", student.student_id)
    .eq("enrollment_status", "Active");

  if (classError) throw classError;

  const classEnrollmentIds = (classEnrollments || []).map(
    (item) => item.enrollment_id
  );

  if (classEnrollmentIds.length === 0) {
    return [];
  }

  // Get active subject enrollments for those class enrollments
  const { data: subjectEnrollments, error: subjectError } =
    await supabase
      .from("student_subject_enrollments")
      .select("assignment_id")
      .in("class_enrollment_id", classEnrollmentIds)
      .eq("enrollment_status", "Active");

  if (subjectError) throw subjectError;

  const assignmentIds = [
    ...new Set(
      (subjectEnrollments || []).map((item) => item.assignment_id)
    ),
  ];

  return getTimetableForAssignments(supabase, assignmentIds);
};


// Parent's children's timetables
// Parent's children's timetables
const getParentPortalTimetable = async (supabase) => {
  const userId = await getAuthenticatedUserId(supabase);

  const { data: parent, error: parentError } = await supabase
    .from("parents")
    .select("parent_id")
    .eq("user_id", userId)
    .single();

  if (parentError) throw parentError;

  const { data: parentLinks, error: linkError } = await supabase
    .from("parent_student")
    .select("student_id")
    .eq("parent_id", parent.parent_id);

  if (linkError) throw linkError;

  const results = [];

  for (const child of parentLinks || []) {
const { data: classEnrollments, error: classError } =
  await supabase
    .from("student_class_enrollments")
    .select("enrollment_id")
    .eq("student_id", child.student_id)
    .eq("enrollment_status", "Active");

if (classError) throw classError;

const classEnrollmentIds = (classEnrollments || []).map(
  (item) => item.enrollment_id
);

    if (classEnrollmentIds.length === 0) continue;

    const { data: subjectEnrollments, error: subjectError } =
      await supabase
        .from("student_subject_enrollments")
        .select("assignment_id")
        .in("class_enrollment_id", classEnrollmentIds)
        .eq("enrollment_status", "Active");

    if (subjectError) throw subjectError;

    const assignmentIds = [
      ...new Set(
        (subjectEnrollments || []).map(
          (item) => item.assignment_id
        )
      ),
    ];

    const childTimetable = await getTimetableForAssignments(
      supabase,
      assignmentIds,
      { student_id: child.student_id }
    );

    results.push(...childTimetable);
  }

  return results;
};


module.exports = {
  createTimetable,
  getTimetables,
  getTimetableById,
  updateTimetable,
  deleteTimetable,

  getTeacherPortalTimetable,
  getStudentPortalTimetable,
  getParentPortalTimetable,
};
