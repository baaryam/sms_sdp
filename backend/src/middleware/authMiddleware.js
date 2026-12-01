
const { createUserSupabaseClient } = require("../config/supabase");

async function authenticateUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required."
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing."
      });
    }

    const supabase = createUserSupabaseClient(token);

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token."
      });
    }

    const { data: profile, error: profileError } = await supabase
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
      return res.status(403).json({
        success: false,
        message: "User profile not found or access denied."
      });
    }

    if (profile.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active."
      });
    }

    req.user = {
      id: authData.user.id,
      email: authData.user.email,
      username: profile.username,
      role: profile.roles?.role_name
    };

    req.supabase = supabase;

    console.log("Authenticated user role:", req.user.role);

    return next();
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication service error."
    });
  }
}

module.exports = { authenticateUser };
