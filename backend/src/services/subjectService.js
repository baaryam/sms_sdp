
const VALID_STATUSES = ["Active", "Inactive"];

const getSubjects = async (supabase) => {
    const { data, error } = await supabase
        .from("subjects")
        .select("*")
        .order("subject_name", { ascending: true });

    if (error) throw error;

    return data || [];
};

const getSubjectById = async (supabase, subjectId) => {
    const { data, error } = await supabase
        .from("subjects")
        .select("*")
        .eq("subject_id", subjectId)
        .single();

    if (error) throw error;

    return data;
};

const createSubject = async (supabase, subjectData) => {
    const {
        subject_name,
        subject_code,
        description
    } = subjectData;

    const { data, error } = await supabase
        .from("subjects")
        .insert({
            subject_name,
            subject_code,
            description: description || null,
            status: "Active"
        })
        .select()
        .single();

    if (error) throw error;

    return data;
};

const updateSubject = async (
    supabase,
    subjectId,
    subjectData
) => {
    const {
        subject_name,
        subject_code,
        description
    } = subjectData;

    const updates = {};

    if (subject_name !== undefined) {
        updates.subject_name = subject_name;
    }

    if (subject_code !== undefined) {
        updates.subject_code = subject_code;
    }

    if (description !== undefined) {
        updates.description = description;
    }

    if (!Object.keys(updates).length) {
        throw new Error("No fields provided for update.");
    }

    const { data, error } = await supabase
        .from("subjects")
        .update(updates)
        .eq("subject_id", subjectId)
        .select()
        .single();

    if (error) throw error;

    return data;
};

const updateSubjectStatus = async (
    supabase,
    subjectId,
    status
) => {
    if (!VALID_STATUSES.includes(status)) {
        throw new Error(
            "Status must be Active or Inactive."
        );
    }

    const { data, error } = await supabase
        .from("subjects")
        .update({ status })
        .eq("subject_id", subjectId)
        .select()
        .single();

    if (error) throw error;

    return data;
};

module.exports = {
    getSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    updateSubjectStatus
};
