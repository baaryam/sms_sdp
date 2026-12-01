const announcementService = require("../services/announcementService");

const handleError = (res, error) => {
  console.error("Announcement Error:", error);

  const message = error.message || "Internal server error";

if (
  message.includes("required") ||
  message.includes("Only Draft announcements can be published")
) {
  return res.status(400).json({ message });
}

  if (message.includes("Announcement not found")) {
    return res.status(404).json({ message });
  }

  if (
    message.includes("not authorized") ||
    message.includes("permission")
  ) {
    return res.status(403).json({ message });
  }

  return res.status(500).json({
    message: "Failed to process announcement"
  });
};

// GET all announcements visible to the user
const getAnnouncements = async (req, res) => {
  try {
    const announcements =
      await announcementService.getAnnouncements(req.supabase);

    return res.status(200).json({
      message: "Announcements retrieved successfully",
      announcements
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET one announcement by ID
const getAnnouncementById = async (req, res) => {
  try {
    const announcement =
      await announcementService.getAnnouncementById(
        req.supabase,
        req.params.announcementId
      );

    return res.status(200).json({
      message: "Announcement retrieved successfully",
      announcement
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST create a Draft announcement
const createAnnouncement = async (req, res) => {
  try {
    const announcement =
      await announcementService.createAnnouncement(
        req.supabase,
        req.body
      );

    return res.status(201).json({
      message: "Draft announcement created successfully",
      announcement
    });
  } catch (error) {
    return handleError(res, error);
  }
};


// PATCH publish an announcement
const publishAnnouncement = async (req, res) => {
  try {
    const announcement =
      await announcementService.publishAnnouncement(
        req.supabase,
        req.params.announcementId
      );

    return res.status(200).json({
      message: "Announcement published successfully",
      announcement
    });
  } catch (error) {
    return handleError(res, error);
  }
};
module.exports = {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  publishAnnouncement
};