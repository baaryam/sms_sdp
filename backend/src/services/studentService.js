
async function getAllStudents(supabase, search = "") {
    let query = supabase
        .from("students")
        .select("*")
        .order("created_at", { ascending: false });

    if (search.trim()) {
        query = query.or(
            `student_name.ilike.%${search.trim()}%,admission_no.ilike.%${search.trim()}%`
        );
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }

    return data;
}

async function getStudentById(supabase, studentId) {
    const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("student_id", studentId)
        .single();

    if (error) {
        throw error;
    }

    return data;
}

async function createStudent(supabase, studentData) {
    const { data, error } = await supabase
        .from("students")
        .insert([studentData])
        .select()
        .single();

    if (error) {
        throw error;
    }

    return data;
}


async function updateStudent(supabase, studentId, updates) {
    const { data, error } = await supabase
        .from("students")
        .update(updates)
        .eq("student_id", studentId)
        .select()
        .single();

    if (error) {
        throw error;
    }

    return data;
}

async function deactivateStudent(supabase, studentId) {
    const { data, error } = await supabase
        .from("students")
        .update({ status: "Inactive" })
        .eq("student_id", studentId)
        .select()
        .single();

    if (error) {
        throw error;
    }

    return data;
}


module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deactivateStudent
};
