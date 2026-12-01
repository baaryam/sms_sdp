
const feedbackService = require("../services/feedbackService");

const handleError = (res, error) => {
  console.error("Feedback Error:", error);

  const message = error.message || "Internal server error";

  if (
    message.includes("required") ||
    message.includes("Invalid feedback status")
  ) {
    return res.status(400).json({ message });
  }

  if (message.includes("Feedback not found")) {
    return res.status(404).json({ message });
  }

  if (
    message.includes("not authorized") ||
    message.includes("permission")
  ) {
    return res.status(403).json({ message });
  }

  return res.status(500).json({
    message: "Failed to process feedback"
  });
};

// GET feedback visible to the authenticated user
const getFeedback = async (req, res) => {
  try {
    const feedback = await feedbackService.getFeedback(
      req.supabase
    );

    return res.status(200).json({
      message: "Feedback retrieved successfully",
      feedback
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST submit feedback
const submitFeedback = async (req, res) => {
  try {
    const feedback = await feedbackService.submitFeedback(
      req.supabase,
      req.body
    );

    return res.status(201).json({
      message: "Feedback submitted successfully",
      feedback
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH update feedback status
const updateFeedbackStatus = async (req, res) => {
  try {
    const feedback = await feedbackService.updateFeedbackStatus(
      req.supabase,
      req.params.feedbackId,
      req.body.status
    );

    return res.status(200).json({
      message: "Feedback status updated successfully",
      feedback
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getFeedback,
  submitFeedback,
  updateFeedbackStatus
};
