import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true, // e.g., 'created', 'moved', 'updated', 'deleted'
    },
    entityType: {
      type: String, // 'Card', 'List', 'Board'
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    entityTitle: {
      type: String,
      required: true,
    },
    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Board",
      required: true,
    },
    details: {
      type: Object, // Flexible field for extra info (e.g., "moved from A to B", "added label Red")
    },
  },
  { timestamps: true }
);

export default mongoose.model("Activity", activitySchema);
