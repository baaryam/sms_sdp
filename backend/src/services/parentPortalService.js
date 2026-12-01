
async function getMyParentProfile(supabase, userId) {
    const { data, error } = await supabase
        .from("parents")
        .select(`
            parent_id,
            user_id,
            parent_name,
            contact,
            email,
            address,
            created_at
        `)
        .eq("user_id", userId)
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error("Parent profile not found.");
    }

    return data;
}


// Get children linked to the authenticated parent
async function getMyChildren(supabase, userId) {
    // Find the parent's own record
    const { data: parent, error: parentError } = await supabase
        .from("parents")
        .select("parent_id")
        .eq("user_id", userId)
        .maybeSingle();

    if (parentError) throw parentError;

    if (!parent) {
        throw new Error("Parent profile not found.");
    }

    // Retrieve only relationships belonging to this parent
    const { data, error } = await supabase
        .from("parent_student")
        .select(`
            parent_student_id,
            relationship,
            created_at,
            students (
                student_id,
                student_name,
                admission_no,
                status
            )
        `)
        .eq("parent_id", parent.parent_id)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((item) => ({
        parent_student_id: item.parent_student_id,
        relationship: item.relationship,
        linked_at: item.created_at,
        student: item.students
    }));
}


// Get one linked child
async function getMyChildById(supabase, userId, studentId) {
    const { data: parent, error: parentError } = await supabase
        .from("parents")
        .select("parent_id")
        .eq("user_id", userId)
        .maybeSingle();

    if (parentError) throw parentError;

    if (!parent) {
        throw new Error("Parent profile not found.");
    }

    const { data, error } = await supabase
        .from("parent_student")
        .select(`
            parent_student_id,
            relationship,
            students (
                student_id,
                student_name,
                admission_no,
                status
            )
        `)
        .eq("parent_id", parent.parent_id)
        .eq("student_id", studentId)
        .maybeSingle();

    if (error) throw error;

    if (!data || !data.students) {
        throw new Error(
            "Student not found or not linked to your parent account."
        );
    }

    return {
        relationship: data.relationship,
        student: data.students
    };
}


module.exports = {
    getMyParentProfile,
    getMyChildren,
    getMyChildById
};
