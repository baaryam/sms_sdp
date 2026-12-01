const timetableService = require("../services/timetableService");

const handleError = (res, error) => {
  console.error("Timetable API error:", error.message);

  const message = error.message || "Internal server error";

  if (
    message.includes("not found") ||
    message.includes("Not found")
  ) {
    return res.status(404).json({ message });
  }

  if (
    message.includes("conflict") ||
    message.includes("later than") ||
    message.includes("between 1 and 7") ||
    message.includes("required") ||
    message.includes("active subject assignments")
  ) {
    return res.status(400).json({ message });
  }

  return res.status(500).json({
    message: "Internal server error",
  });
};

// Create timetable entry
const createTimetable = async (req, res) => {
  try {
    const result = await timetableService.createTimetable(
      req.supabase,
      req.body
    );

    return res.status(201).json({
      message: "Timetable entry created successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get all timetable entries
const getTimetables = async (req, res) => {
  try {
    const result = await timetableService.getTimetables(
      req.supabase,
      req.query
    );

    return res.status(200).json({
      message: "Timetable entries retrieved successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get timetable entry by ID
const getTimetableById = async (req, res) => {
  try {
    const result = await timetableService.getTimetableById(
      req.supabase,
      req.params.id
    );

    return res.status(200).json({
      message: "Timetable entry retrieved successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Update timetable entry
const updateTimetable = async (req, res) => {
  try {
    const result = await timetableService.updateTimetable(
      req.supabase,
      req.params.id,
      req.body
    );

    return res.status(200).json({
      message: "Timetable entry updated successfully",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Delete timetable entry
const deleteTimetable = async (req, res) => {
  try {
    const result = await timetableService.deleteTimetable(
      req.supabase,
      req.params.id
    );

    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
};


const getTeacherPortalTimetable = async (req, res) => {
  try {
    const data = await timetableService.getTeacherPortalTimetable(
      req.supabase
    );

    return res.status(200).json({
      message: "Teacher timetable retrieved successfully",
      data,
    });
  } catch (error) {
    console.error("Teacher timetable error:", error.message);
    return res.status(500).json({
      message: "Unable to retrieve teacher timetable",
    });
  }
};

const getStudentPortalTimetable = async (req, res) => {
  try {
    const data = await timetableService.getStudentPortalTimetable(
      req.supabase
    );

    return res.status(200).json({
      message: "Student timetable retrieved successfully",
      data,
    });
  } catch (error) {
    console.error("Student timetable error:", error.message);
    return res.status(500).json({
      message: "Unable to retrieve student timetable",
    });
  }
};

const getParentPortalTimetable = async (req, res) => {
  try {
    const data = await timetableService.getParentPortalTimetable(
      req.supabase
    );

    return res.status(200).json({
      message: "Children's timetables retrieved successfully",
      data,
    });
  } catch (error) {
    console.error("Parent timetable error:", error.message);
    return res.status(500).json({
      message: "Unable to retrieve children's timetables",
    });
  }
};


module.exports = {
  createTimetable,
  getTimetables,
  getTimetableById,
  updateTimetable,
  deleteTimetable,

  getTeacherPortalTimetable,
  getStudentPortalTimetable,
  getParentPortalTimetable,
};