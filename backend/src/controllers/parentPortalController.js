
const parentPortalService =
    require("../services/parentPortalService");


// GET MY PROFILE
async function getMyProfile(req, res) {
    try {
        const data = await parentPortalService.getMyParentProfile(
            req.supabase,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            data
        });

    } catch (error) {
        console.error("Parent profile error:", error);

        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
}


// GET MY CHILDREN
async function getMyChildren(req, res) {
    try {
        const data = await parentPortalService.getMyChildren(
            req.supabase,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Parent children error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// GET ONE OF MY CHILDREN
async function getMyChildById(req, res) {
    try {
        const data = await parentPortalService.getMyChildById(
            req.supabase,
            req.user.id,
            req.params.studentId
        );

        return res.status(200).json({
            success: true,
            data
        });

    } catch (error) {
        console.error("Parent child details error:", error);

        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
}


module.exports = {
    getMyProfile,
    getMyChildren,
    getMyChildById
};
