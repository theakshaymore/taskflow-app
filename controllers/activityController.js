import Activity from "../models/Activity.js";

export const getActivities = async (req, res) => {
  try {
    const { boardId } = req.params;
    const activities = await Activity.find({ board: boardId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("user", "name email"); // avatar might not exist in User model, checking User model first would be safe but standard fields are name/email usually.
    // User interface in frontend had 'avatar?', so maybe it exists.
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
