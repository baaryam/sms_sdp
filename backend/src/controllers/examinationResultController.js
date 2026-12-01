
const examinationResultService = require("../services/examinationResultService");

const handleError = (res, error) => {
  console.error("Examination Result Error:", error);

  const message = error.message || "Internal server error";

  // Authorization / ownership errors
  if (message.toLowerCase().includes("not authorized")) {
    return res.status(403).json({ message });
  }

  // Validation errors
  if (
    message.includes("required") ||
    message.includes("Marks") ||
    message.includes("Marks cannot") ||
    message.includes("Examination not found") ||
    message.includes("only be entered") ||
    message.includes("not actively enrolled") ||
    message.includes("already exists")
  ) {
    return res.status(400).json({ message });
  }

  // Resource not found
  if (
    message.includes("Result not found") ||
    message.includes("Examination result not found")
  ) {
    return res.status(404).json({ message });
  }

  // Unexpected server errors
  return res.status(500).json({
    message: "Failed to process examination result"
  });
};

const createExaminationResult = async (req, res) => {
  try {
    const result =
      await examinationResultService.createExaminationResult(
        req.supabase,
        req.body
      );

    return res.status(201).json({
      message: "Examination result created successfully",
      result
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateExaminationResult = async (req, res) => {
  try {
    const result =
      await examinationResultService.updateExaminationResult(
        req.supabase,
        req.params.resultId,
        req.body
      );

    return res.status(200).json({
      message: "Examination result updated successfully",
      result
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const publishExaminationResult = async (req, res) => {
  try {
    const result =
      await examinationResultService.publishExaminationResult(
        req.supabase,
        req.params.resultId
      );

    return res.status(200).json({
      message: "Examination result published successfully",
      result
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getStudentPublishedResults = async (req, res) => {
  try {
    const results =
      await examinationResultService.getStudentPublishedResults(
        req.supabase
      );

    return res.status(200).json({
      message: "Student published results retrieved successfully",
      results
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getParentPublishedResults = async (req, res) => {
  try {
    const results =
      await examinationResultService.getParentPublishedResults(
        req.supabase
      );

    return res.status(200).json({
      message: "Parent published results retrieved successfully",
      results
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createExaminationResult,
  updateExaminationResult,
  publishExaminationResult,
  getStudentPublishedResults,
  getParentPublishedResults
};
