
async function linkParentToStudent(
    supabase,
    parentId,
    studentId,
    relationship
) {
    if (!parentId || !studentId || !relationship) {
        throw new Error(
            "Parent ID, Student ID and relationship are required."
        );
    }

    // Check parent exists
    const { data: parent, error: parentError } = await supabase
        .from("parents")
        .select("parent_id")
        .eq("parent_id", parentId)
        .maybeSingle();

    if (parentError) throw parentError;

    if (!parent) {
        throw new Error("Parent not found or not accessible.");
    }

    // Check student exists
    const { data: student, error: studentError } = await supabase
        .from("students")
        .select("student_id")
        .eq("student_id", studentId)
        .maybeSingle();

    if (studentError) throw studentError;

    if (!student) {
        throw new Error("Student not found or not accessible.");
    }

    // Check existing relationship
    const { data: existing, error: existingError } = await supabase
        .from("parent_student")
        .select("parent_student_id")
        .eq("parent_id", parentId)
        .eq("student_id", studentId)
        .maybeSingle();

    if (existingError) throw existingError;

    if (existing) {
        throw new Error(
            "This parent is already linked to this student."
        );
    }

    // Create relationship
    const { data, error } = await supabase
        .from("parent_student")
        .insert({
            parent_id: parentId,
            student_id: studentId,
            relationship: relationship.trim()
        })
        .select()
        .single();

    if (error) {
        if (error.code === "23505") {
            throw new Error(
                "This parent–student relationship already exists."
            );
        }

        throw error;
    }

    return data;
}


// GET STUDENTS LINKED TO A PARENT
async function getStudentsByParent(supabase, parentId) {
    const { data, error } = await supabase
        .from("parent_student")
        .select(`
            parent_student_id,
            parent_id,
            student_id,
            relationship,
            created_at,
            students (
                student_id,
                student_name,
                admission_no,
                status
            )
        `)
        .eq("parent_id", parentId)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data || [];
}


// REMOVE PARENT–STUDENT RELATIONSHIP
async function removeParentStudentLink(
    supabase,
    parentId,
    studentId
) {
    const { data, error } = await supabase
        .from("parent_student")
        .delete()
        .eq("parent_id", parentId)
        .eq("student_id", studentId)
        .select()
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error(
            "Parent–student relationship not found or removal not permitted."
        );
    }

    return data;
}


// GET PARENTS LINKED TO A STUDENT
async function getParentsByStudent(supabase, studentId) {
    const { data, error } = await supabase
        .from("parent_student")
        .select(`
            parent_student_id,
            parent_id,
            student_id,
            relationship,
            created_at,
            parents (
                parent_id,
                parent_name,
                contact,
                email
            )
        `)
        .eq("student_id", studentId)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data || [];
}


module.exports = {
    linkParentToStudent,
    getStudentsByParent,
    removeParentStudentLink,
    getParentsByStudent
};
