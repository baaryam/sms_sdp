
const examinationService = require("../services/examinationService");

const handleError = (res, error) => {
  console.error("Examination API error:", error.message);

  const message = error.message || "Internal server error";

  if (message.includes("not found")) {
    return res.status(404).json({ message });
  }

  if (
    message.includes("required") ||
    message.includes("greater than 0") ||
    message.includes("must be") ||
    message.includes("does not belong") ||
    message.includes("active subject assignment")
  ) {
    return res.status(400).json({ message });
  }

  if (
    error.code === "23505"
  ) {
    return res.status(409).json({
      message: "A duplicate examination record exists",
    });
  }

  return res.status(500).json({
    message: "Internal server error",
  });
};

// POST /api/examinations
const createExamination = async (req, res) => {
  try {
    const data = await examinationService.createExamination(
      req.supabase,
      req.body
    );

    return res.status(201).json({
      message: "Examination created successfully",
      data,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/examinations
const getExaminations = async (req, res) => {
  try {
    const data = await examinationService.getExaminations(
      req.supabase,
      req.query
    );

    return res.status(200).json({
      message: "Examinations retrieved successfully",
      data,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/examinations/:id
const getExaminationById = async (req, res) => {
  try {
    const data = await examinationService.getExaminationById(
      req.supabase,
      req.params.id
    );

    return res.status(200).json({
      message: "Examination retrieved successfully",
      data,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PUT /api/examinations/:id
const updateExamination = async (req, res) => {
  try {
    const data = await examinationService.updateExamination(
      req.supabase,
      req.params.id,
      req.body
    );

    return res.status(200).json({
      message: "Examination updated successfully",
      data,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /api/examinations/:id
const deleteExamination = async (req, res) => {
  try {
    const data = await examinationService.deleteExamination(
      req.supabase,
      req.params.id
    );

    return res.status(200).json(data);
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createExamination,
  getExaminations,
  getExaminationById,
  updateExamination,
  deleteExamination,
};
