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
    popupSize: {
      type: String,
      enum: ["small", "medium", "large"],
      default: "medium",
    },
    popupPosition: {
      type: String,
      enum: ["bottom-right", "bottom-left", "top-right", "center"],
      default: "bottom-right",
    },
    popupFontColor: {
      type: String,
      default: "#1e293b",
    },
    popupFontFamily: {
      type: String,
      enum: ["sans", "serif", "mono"],
      default: "sans",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Settings ||
  mongoose.model("Settings", SettingsSchema);
