import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema(
  {
    userEmail: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
      default: "",
    },
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    remindAt: {
      type: Date,
      required: [true, "Reminder time is required"],
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "triggered", "completed", "paused"],
      default: "pending",
      index: true,
    },
    intervalMinutes: {
      type: Number,
      min: 1,
      default: null,
    },
    dailyTarget: {
      type: Number,
      default: 1,
      min: 1,
    },
    todayCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastCountDate: {
      type: String,
      default: "",
    },
    popupPosition: {
      type: String,
      default: "bottom-right",
    },
    intervalSeconds: {
      type: Number,
      min: 1,
      default: null,
    },
    daysOfWeek: {
      type: [Number], // 0 = Sun, 1 = Mon, ..., 6 = Sat
      default: [0, 1, 2, 3, 4, 5, 6],
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    characterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Character",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Task || mongoose.model("Task", TaskSchema);
