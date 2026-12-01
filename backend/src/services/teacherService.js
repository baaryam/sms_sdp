
const supabaseAdmin = require("../config/supabaseAdmin");

// ============================================
// CREATE TEACHER ACCOUNT
// ============================================

async function createTeacher(teacherData) {
    const {
        username,
        email,
        password,
        staff_name,
        contact,
        address,
        employment_date,
        qualification,
        specialization
    } = teacherData;

    let authUserId = null;
    let staffId = null;
    let teacherId = null;

    try {
        // 1. Find the existing Teacher role
        const { data: role, error: roleError } =
            await supabaseAdmin
                .from("roles")
                .select("role_id, role_name")
                .eq("role_name", "Teacher")
                .single();

        if (roleError) throw roleError;

        // 2. Create Supabase Auth account
        const { data: authData, error: authError } =
            await supabaseAdmin.auth.admin.createUser({
                email,
                password,
                email_confirm: false,
                user_metadata: {
                    username,
                    account_type: "Teacher"
                }
            });

        if (authError) throw authError;

        authUserId = authData.user.id;

        // 3. Create user profile
        const { error: profileError } =
            await supabaseAdmin
                .from("user_profiles")
                .insert({
                    user_id: authUserId,
                    role_id: role.role_id,
                    username,
                    email,
                    status: "Active"
                });

        if (profileError) throw profileError;

        // 4. Create staff record
        const { data: staff, error: staffError } =
            await supabaseAdmin
                .from("staff")
                .insert({
                    user_id: authUserId,
                    staff_name,
                    staff_type: "Academic",
                    contact: contact || null,
                    address: address || null,
                    employment_date: employment_date || null
                })
                .select()
                .single();

        if (staffError) throw staffError;

        staffId = staff.staff_id;

        // 5. Create teacher-specific record
        const { data: teacher, error: teacherError } =
            await supabaseAdmin
                .from("teachers")
                .insert({
                    staff_id: staffId,
                    qualification: qualification || null,
                    specialization: specialization || null
                })
                .select()
                .single();

        if (teacherError) throw teacherError;

        teacherId = teacher.teacher_id;

        return {
            teacher_id: teacherId,
            staff_id: staffId,
            user_id: authUserId,
            username,
            email,
            staff_name,
            contact,
            address,
            employment_date,
            qualification,
            specialization
        };

    } catch (error) {

        // Clean up records created before a failure.
        // Delete in reverse dependency order.
        if (teacherId) {
            await supabaseAdmin
                .from("teachers")
                .delete()
                .eq("teacher_id", teacherId);
        }

        if (staffId) {
            await supabaseAdmin
                .from("staff")
                .delete()
                .eq("staff_id", staffId);
        }

        if (authUserId) {
            const { error: deleteError } =
                await supabaseAdmin.auth.admin.deleteUser(authUserId);

            if (deleteError) {
                console.error(
                    "Teacher account cleanup failed:",
                    deleteError.message
                );
            }
        }

        throw error;
    }
}


// ============================================
// GET ALL TEACHERS
// ============================================

async function getTeachers(supabase) {
    const { data, error } = await supabase
        .from("teachers")
        .select(`
            teacher_id,
            staff_id,
            qualification,
            specialization,
            created_at,
            staff (
                staff_id,
                user_id,
                staff_name,
                staff_type,
                contact,
                address,
                employment_date,
                user_profiles (
                    username,
                    email,
                    status
                )
            )
        `)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data || [];
}


// ============================================
// GET TEACHER BY ID
// ============================================

async function getTeacherById(supabase, teacherId) {
    const { data, error } = await supabase
        .from("teachers")
        .select(`
            teacher_id,
            staff_id,
            qualification,
            specialization,
            created_at,
            staff (
                staff_id,
                user_id,
                staff_name,
                staff_type,
                contact,
                address,
                employment_date,
                user_profiles (
                    username,
                    email,
                    status
                )
            )
        `)
        .eq("teacher_id", teacherId)
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error("Teacher not found or access denied.");
    }

    return data;
}


// ============================================
// UPDATE TEACHER DETAILS
// ============================================

async function updateTeacher(supabase, teacherId, updates) {

    const { data: teacher, error: teacherError } = await supabase
        .from("teachers")
        .select("teacher_id, staff_id")
        .eq("teacher_id", teacherId)
        .maybeSingle();

    if (teacherError) throw teacherError;

    if (!teacher) {
        throw new Error("Teacher not found.");
    }

    const staffFields = [
        "staff_name",
        "contact",
        "address",
        "employment_date"
    ];

    const teacherFields = [
        "qualification",
        "specialization"
    ];

    const staffUpdates = {};
    const teacherUpdates = {};

    for (const field of staffFields) {
        if (updates[field] !== undefined) {
            staffUpdates[field] = updates[field];
        }
    }

    for (const field of teacherFields) {
        if (updates[field] !== undefined) {
            teacherUpdates[field] = updates[field];
        }
    }

    if (
        Object.keys(staffUpdates).length === 0 &&
        Object.keys(teacherUpdates).length === 0
    ) {
        throw new Error("No valid teacher fields provided.");
    }

    // Update staff details
    if (Object.keys(staffUpdates).length > 0) {
        const { error } = await supabase
            .from("staff")
            .update(staffUpdates)
            .eq("staff_id", teacher.staff_id);

        if (error) throw error;
    }

    // Update teacher-specific details
    if (Object.keys(teacherUpdates).length > 0) {
        const { error } = await supabase
            .from("teachers")
            .update(teacherUpdates)
            .eq("teacher_id", teacherId);

        if (error) throw error;
    }

    return getTeacherById(supabase, teacherId);
}


// ============================================
// DEACTIVATE TEACHER ACCOUNT
// ============================================

async function deactivateTeacher(supabase, teacherId) {

    const { data: teacher, error: teacherError } = await supabase
        .from("teachers")
        .select(`
            teacher_id,
            staff (
                user_id
            )
        `)
        .eq("teacher_id", teacherId)
        .maybeSingle();

    if (teacherError) throw teacherError;

    if (!teacher || !teacher.staff?.user_id) {
        throw new Error("Teacher account not found.");
    }

    const userId = teacher.staff.user_id;

    const { data, error } = await supabaseAdmin
        .from("user_profiles")
        .update({
            status: "Inactive",
            updated_at: new Date().toISOString()
        })
        .eq("user_id", userId)
        .select("user_id, status")
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error("Teacher user profile not found.");
    }

    return {
        teacher_id: teacher.teacher_id,
        user_id: data.user_id,
        status: data.status
    };
}


module.exports = {
    createTeacher,
    getTeachers,
    getTeacherById,
    updateTeacher,
    deactivateTeacher
};
