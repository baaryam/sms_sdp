const getUserId = async (supabase) => {
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Unable to identify authenticated user");
  }

  return user.id;
};

// Get announcements visible to the authenticated user
const getAnnouncements = async (supabase) => {
  const { data, error } = await supabase
    .from("announcements")
    .select(`
      announcement_id,
      title,
      content,
      target_role_id,
      status,
      published_at,
      created_at,
      created_by
    `)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};

// Get one announcement by ID
const getAnnouncementById = async (
  supabase,
  announcementId
) => {
  const { data, error } = await supabase
    .from("announcements")
    .select(`
      announcement_id,
      title,
      content,
      target_role_id,
      status,
      published_at,
      created_at,
      created_by
    `)
    .eq("announcement_id", announcementId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Announcement not found");
  }

  return data;
};

// Create a Draft announcement
const createAnnouncement = async (
  supabase,
  payload
) => {
  const userId = await getUserId(supabase);

  const {
    title,
    content,
    target_role_id
  } = payload;

  if (!title || !content) {
    throw new Error("Title and content are required");
  }

  const { data, error } = await supabase
    .from("announcements")
    .insert({
      title: title.trim(),
      content: content.trim(),
      target_role_id: target_role_id || null,
      created_by: userId,
      status: "Draft"
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

// Publish a Draft announcement
const publishAnnouncement = async (
  supabase,
  announcementId
) => {
  const { data: existingAnnouncement, error: fetchError } =
    await supabase
      .from("announcements")
      .select("announcement_id, status")
      .eq("announcement_id", announcementId)
      .maybeSingle();

  if (fetchError) {
    throw fetchError;
  }

  if (!existingAnnouncement) {
    throw new Error("Announcement not found");
  }

  if (existingAnnouncement.status !== "Draft") {
    throw new Error("Only Draft announcements can be published");
  }

  const { data, error } = await supabase
    .from("announcements")
    .update({
      status: "Published",
      published_at: new Date().toISOString()
    })
    .eq("announcement_id", announcementId)
    .eq("status", "Draft")
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

module.exports = {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  publishAnnouncement
};