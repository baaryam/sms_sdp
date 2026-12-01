
const supabaseAdmin = require("../config/supabaseAdmin");

// ============================================
// CREATE PARENT ACCOUNT
// ============================================

async function createParent(parentData) {
    const {
        username,
        email,
        password,
        parent_name,
        contact,
        address
    } = parentData;

    let authUserId = null;

    try {
        // 1. Find the existing Parent role
        const { data: role, error: roleError } = await supabaseAdmin
            .from("roles")
            .select("role_id, role_name")
            .eq("role_name", "Parent")
            .single();

        if (roleError) throw roleError;

        if (!role) {
            throw new Error("Parent role does not exist.");
        }

        // 2. Create Supabase Auth user
        const { data: authData, error: authError } =
            await supabaseAdmin.auth.admin.createUser({
                email,
                password,
                email_confirm: false,           // Do not send confirmation email
                user_metadata: {
                    username,
                    account_type: "Parent"
                }
            });

        if (authError) throw authError;

        if (!authData.user) {
            throw new Error("Supabase Auth user creation failed.");
        }

        authUserId = authData.user.id;

        // 3. Create user_profiles record
        const { error: profileError } = await supabaseAdmin
            .from("user_profiles")
            .insert({
                user_id: authUserId,
                role_id: role.role_id,
                username,
                email,
                status: "Active"
            });

        if (profileError) throw profileError;

        // 4. Create parents record
        const { data: parent, error: parentError } =
            await supabaseAdmin
                .from("parents")
                .insert({
                    user_id: authUserId,
                    parent_name,
                    contact,
                    email,
                    address: address || null
                })
                .select(`
                    parent_id,
                    user_id,
                    parent_name,
                    contact,
                    email,
                    address,
                    created_at
                `)
                .single();

        if (parentError) throw parentError;

        return {
            parent,
            username,
            email
        };

    } catch (error) {

        // Roll back Auth user and cascading profile
        // if a later database operation fails.
        if (authUserId) {
            const { error: rollbackError } =
                await supabaseAdmin.auth.admin.deleteUser(authUserId);

            if (rollbackError) {
                console.error(
                    "Parent account rollback failed:",
                    rollbackError.message
                );
            }
        }

        throw error;
    }
}


// ============================================
// GET ALL PARENTS
// ============================================

async function getParents(supabase) {
    const { data, error } = await supabase
        .from("parents")
        .select(`
            parent_id,
            user_id,
            parent_name,
            contact,
            email,
            address,
            created_at,
            user_profiles (
                username,
                status
            )
        `)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data || [];
}


// ============================================
// GET PARENT BY ID
// ============================================

async function getParentById(supabase, parentId) {
    const { data, error } = await supabase
        .from("parents")
        .select(`
            parent_id,
            user_id,
            parent_name,
            contact,
            email,
            address,
            created_at,
            user_profiles (
                username,
                status
            )
        `)
        .eq("parent_id", parentId)
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error("Parent not found or access denied.");
    }

    return data;
}

// ============================================
// GET LOGGED-IN PARENT PROFILE
// ============================================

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


async function getMyParentDashboard(supabase, userId) {
    // Get the logged-in Parent's profile
    const parent = await getMyParentProfile(supabase, userId);

    // Get the Parent's linked children
    const { data: children, error: childrenError } = await supabase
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
        .eq("parent_id", parent.parent_id);

    if (childrenError) throw childrenError;

    // Get published results for the Parent's linked children
    const examinationResultService =
        require("./examinationResultService");

    const results =
        await examinationResultService.getParentPublishedResults(supabase);

    return {
        parent,
        children: children || [],
        children_count: (children || []).length,
        published_results: results || [],
        published_results_count: (results || []).length
    };
}


// ============================================
// UPDATE PARENT DETAILS
// ============================================

async function updateParent(supabase, parentId, updates) {
    const allowedFields = [
        "parent_name",
        "contact",
        "address"
    ];

    const updateData = {};

    for (const field of allowedFields) {
        if (updates[field] !== undefined) {
            updateData[field] = updates[field];
        }
    }

    if (Object.keys(updateData).length === 0) {
        throw new Error("No valid parent fields provided.");
    }

    const { data, error } = await supabase
        .from("parents")
        .update(updateData)
        .eq("parent_id", parentId)
        .select()
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error("Parent not found or update not permitted.");
    }

    return data;
}


// ============================================
// DEACTIVATE PARENT ACCOUNT
// ============================================

async function deactivateParent(supabase, parentId) {
    // Find the parent and corresponding Auth profile
    const { data: parent, error: parentError } = await supabase
        .from("parents")
        .select("parent_id, user_id")
        .eq("parent_id", parentId)
        .maybeSingle();

    if (parentError) throw parentError;

    if (!parent) {
        throw new Error("Parent not found.");
    }

    // Mark the profile inactive.
    // Keep the Auth user and parent record for history.
    const { data: profile, error: profileError } =
        await supabaseAdmin
            .from("user_profiles")
            .update({
                status: "Inactive",
                updated_at: new Date().toISOString()
            })
            .eq("user_id", parent.user_id)
            .select("user_id, status")
            .maybeSingle();

    if (profileError) throw profileError;

    if (!profile) {
        throw new Error("Parent user profile not found.");
    }

    return {
        parent_id: parent.parent_id,
        user_id: profile.user_id,
        status: profile.status
    };
}


module.exports = {
    createParent,
    getParents,
    getParentById,
    getMyParentProfile,
    getMyParentDashboard,
    updateParent,
    deactivateParent
};
