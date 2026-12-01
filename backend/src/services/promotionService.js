
async function promoteStudent(supabase, promotionData) {
    const { data, error } = await supabase.rpc(
        "gmms_promote_student",
        {
            p_student_id: promotionData.student_id,
            p_previous_enrollment_id:
                promotionData.previous_enrollment_id,
            p_new_class_id: promotionData.new_class_id,
            p_new_academic_year_id:
                promotionData.new_academic_year_id
        }
    );

    if (error) throw error;

    return data;
}

module.exports = { promoteStudent };
