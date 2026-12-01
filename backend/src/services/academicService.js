
async function getAcademicYears(supabase) {
    const { data, error } = await supabase
        .from("academic_years")
        .select("*")
        .order("start_date", { ascending: false });

    if (error) throw error;
    return data;
}

async function createAcademicYear(supabase, yearData) {
    const { data, error } = await supabase
        .from("academic_years")
        .insert([yearData])
        .select()
        .single();

    if (error) throw error;
    return data;
}

async function getTerms(supabase, academicYearId) {
    let query = supabase
        .from("academic_terms")
        .select("*")
        .order("term_number");

    if (academicYearId) {
        query = query.eq("academic_year_id", academicYearId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data;
}

async function createAcademicTerm(supabase, termData) {
    // Confirm that the selected academic year exists
    const { data: year, error: yearError } = await supabase
        .from("academic_years")
        .select("start_date, end_date")
        .eq("academic_year_id", termData.academic_year_id)
        .single();

    if (yearError) throw yearError;

    // Ensure the term falls within the academic year
    if (
        termData.start_date < year.start_date ||
        termData.end_date > year.end_date
    ) {
        throw new Error(
            "Academic term dates must fall within the academic year"
        );
    }

    const { data, error } = await supabase
        .from("academic_terms")
        .insert([termData])
        .select()
        .single();

    if (error) throw error;
    return data;
}

async function getClasses(supabase) {
    const { data, error } = await supabase
        .from("classes")
        .select("*")
        .order("grade")
        .order("section");

    if (error) throw error;
    return data;
}

async function createClass(supabase, classData) {
    const { data, error } = await supabase
        .from("classes")
        .insert([classData])
        .select()
        .single();

    if (error) throw error;
    return data;
}

module.exports = {
    getAcademicYears,
    createAcademicYear,
    getTerms,
    createAcademicTerm,
    getClasses,
    createClass
};
