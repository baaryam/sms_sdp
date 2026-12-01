
const subjectEnrollmentService = require("../services/subjectEnrollmentService");

// GET all subject enrollments
const getEnrollments = async (req, res) => {
  try {
    const enrollments = await subjectEnrollmentService.getEnrollments(
      req.supabase,
      req.query
    );

    return res.status(200).json({
      success: true,
      count: enrollments.length,
      data: enrollments
    });
  } catch (error) {
    console.error("Get subject enrollments error:", error.message);

    return res.status(500).json({
    success: false,
    message: "Failed to retrieve subject enrollments."
    });
  }
};

// GET individual subject enrollment
const getEnrollmentById = async (req, res) => {
  try {
    const enrollment = await subjectEnrollmentService.getEnrollmentById(
      req.supabase,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: enrollment
    });
  } catch (error) {
    console.error("Get subject enrollment error:", error.message);

    return res.status(404).json({
      success: false,
      message: error.message || "Subject enrollment not found."
    });
  }
};

// POST create subject enrollment
const createEnrollment = async (req, res) => {
  try {
    const enrollment = await subjectEnrollmentService.createEnrollment(
      req.supabase,
      req.body,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: "Student subject enrollment created successfully.",
      data: enrollment
    });
  } catch (error) {
    console.error("Create subject enrollment error:", error.message);

    const statusCode = error.statusCode || 400;

    return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500
        ? "Failed to create subject enrollment."
        : error.message
    });
  }
};

const {
  updateEnrollmentStatus,
  deactivateEnrollment
} = require("../services/subjectEnrollmentService");

module.exports = {
  getEnrollments,
  getEnrollmentById,
  createEnrollment,
  updateEnrollmentStatus,
  deactivateEnrollment
};
