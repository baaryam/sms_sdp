
const parentStudentService =
    require("../services/parentStudentService");


// LINK PARENT TO STUDENT
async function linkParentToStudent(req, res) {
    try {
        const { relationship } = req.body;

        const data = await parentStudentService.linkParentToStudent(
            req.supabase,
            req.params.parentId,
            req.body.student_id,
            relationship
        );

        return res.status(201).json({
            success: true,
            message: "Parent linked to student successfully.",
            data
        });

    } catch (error) {
        console.error("Parent-student linking error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// GET STUDENTS OF A PARENT
async function getStudentsByParent(req, res) {
    try {
        const data = await parentStudentService.getStudentsByParent(
            req.supabase,
            req.params.parentId
        );

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get parent students error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


async function getMyStudents(req, res) {
    try {
        // Find the Parent record belonging to the logged-in user
        const { data: parent, error: parentError } = await req.supabase
            .from("parents")
            .select("parent_id")
            .eq("user_id", req.user.id)
            .single();

        if (parentError || !parent) {
            return res.status(404).json({
                success: false,
                message: "Parent profile not found."
            });
        }

        // Retrieve only this Parent's linked students
        const data = await parentStudentService.getStudentsByParent(
            req.supabase,
            parent.parent_id
        );

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get my students error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your linked students."
        });
    }
}



// REMOVE PARENT–STUDENT LINK
async function removeParentStudentLink(req, res) {
    try {
        const data =
            await parentStudentService.removeParentStudentLink(
                req.supabase,
                req.params.parentId,
                req.params.studentId
            );

        return res.status(200).json({
            success: true,
            message: "Parent–student relationship removed successfully.",
            data
        });

    } catch (error) {
        console.error("Remove parent-student link error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


// GET PARENTS OF A STUDENT
async function getParentsByStudent(req, res) {
    try {
        const data = await parentStudentService.getParentsByStudent(
            req.supabase,
            req.params.studentId
        );

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get student parents error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}


module.exports = {
    linkParentToStudent,
    getStudentsByParent,
    getMyStudents,
    removeParentStudentLink,
    getParentsByStudent
};