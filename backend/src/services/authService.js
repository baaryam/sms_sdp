
const { createClient } = require("@supabase/supabase-js");
const { createUserSupabaseClient } = require("../config/supabase");

function createAuthClient() {
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false
            }
        }
    );
}

async function loginUser(email, password) {
    const supabaseAuth = createAuthClient();

    const { data: authData, error: authError } =
        await supabaseAuth.auth.signInWithPassword({
            email,
            password
        });

    if (authError || !authData.user || !authData.session) {
        throw new Error("Invalid email or password");
    }

    const userSupabase = createUserSupabaseClient(
        authData.session.access_token
    );

    const { data: profile, error: profileError } =
        await userSupabase
            .from("user_profiles")
            .select(`
                user_id,
                username,
                email,
                status,
                roles (
                    role_name
                )
            `)
            .eq("user_id", authData.user.id)
            .single();

    if (profileError || !profile) {
        console.error("Profile retrieval failed:", profileError);
        throw new Error("Account profile could not be retrieved.");
    }

    if (profile.status !== "Active") {
        throw new Error("Your account is not active");
    }

    // Ensure the account has a role assigned.
    if (!profile.roles?.role_name) {
        throw new Error(
            "Your account does not have an assigned role."
        );
    }

    return {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
        expires_in: authData.session.expires_in,
        user: {
            id: profile.user_id,
            email: profile.email,
            username: profile.username,
            role: profile.roles.role_name
        }
    };
}

async function refreshUserSession(refreshToken) {
    // Validate refresh token input.
    if (!refreshToken || typeof refreshToken !== "string") {
        throw new Error("A valid refresh token is required.");
    }

    const supabaseAuth = createAuthClient();

    const { data, error } =
        await supabaseAuth.auth.refreshSession({
            refresh_token: refreshToken
        });

    if (error || !data.session) {
        throw new Error("Session expired. Please log in again.");
    }

    return {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_in: data.session.expires_in
    };
}

async function logoutUser(accessToken, refreshToken) {
    if (
        !accessToken ||
        typeof accessToken !== "string" ||
        !refreshToken ||
        typeof refreshToken !== "string"
    ) {
        throw new Error("Valid session tokens are required.");
    }

    const supabaseAuth = createAuthClient();

    const { error: sessionError } =
        await supabaseAuth.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
        });

    if (sessionError) {
        throw new Error("Unable to verify session for logout.");
    }

    const { error } = await supabaseAuth.auth.signOut({
        scope: "local"
    });

    if (error) {
        throw new Error("Logout failed.");
    }

    return true;
}

module.exports = {
    loginUser,
    refreshUserSession,
    logoutUser
};
