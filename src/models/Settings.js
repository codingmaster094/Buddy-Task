import mongoose from "mongoose";

const SettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
    },
    quietHoursEnabled: {
      type: Boolean,
      default: false,
    },
    quietStart: {
      type: String,
      default: "22:00",
    },
    quietEnd: {
      type: String,
      default: "07:00",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Settings ||
  mongoose.model("Settings", SettingsSchema);
