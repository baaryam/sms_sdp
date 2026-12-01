
const portalSubjectService = require("../services/portalSubjectService");

const getMyStudentSubjects = async (req, res) => {
  try {
    const data = await portalSubjectService.getMyStudentSubjects(
      req.supabase,
      req.user.id
    );

    return res.status(200).json({
      message: "Student subjects retrieved successfully.",
      data
    });
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Failed to retrieve student subjects."
    });
  }
};

const getMyChildrenSubjects = async (req, res) => {
  try {
    const data = await portalSubjectService.getMyChildrenSubjects(
      req.supabase,
      req.user.id
    );

    return res.status(200).json({
      message: "Children's subjects retrieved successfully.",
      data
    });
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Failed to retrieve children's subjects."
    });
  }
};

module.exports = {
  getMyStudentSubjects,
  getMyChildrenSubjects
};
