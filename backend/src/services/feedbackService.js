
const getFeedback = async (supabase) => {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .order("submitted_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};


const submitFeedback = async (supabase, feedbackData) => {
  const { subject, message } = feedbackData;

  if (!subject || !subject.trim()) {
    throw new Error("Subject is required");
  }

  if (!message || !message.trim()) {
    throw new Error("Message is required");
  }

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    throw new Error("User not authorized");
  }

  const { data, error } = await supabase
    .from("feedback")
    .insert({
      submitted_by: userData.user.id,
      subject: subject.trim(),
      message: message.trim()
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};



const updateFeedbackStatus = async (
  supabase,
  feedbackId,
  status
) => {
  const allowedStatuses = ["Pending", "Reviewed", "Resolved"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid feedback status");
  }

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    throw new Error("User not authorized");
  }

  const { data, error } = await supabase
    .from("feedback")
    .update({
      status,
      reviewed_by: userData.user.id,
      reviewed_at: new Date().toISOString()
    })
    .eq("feedback_id", feedbackId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Feedback not found");
  }

  return data;
};


module.exports = {
  getFeedback,
  submitFeedback,
  updateFeedbackStatus
};
