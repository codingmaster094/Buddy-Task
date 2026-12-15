import mongoose from "mongoose";

const ReminderLogSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
      index: true,
    },
    triggeredAt: {
      type: Date,
      default: Date.now,
    },
    action: {
      type: String,
      enum: ["shown", "completed", "snoozed", "dismissed"],
      default: "shown",
    },
  },
  { timestamps: true }
);

export default mongoose.models.ReminderLog ||
  mongoose.model("ReminderLog", ReminderLogSchema);
