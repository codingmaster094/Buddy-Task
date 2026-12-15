import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    videoFile: {
      type: String,
      required: true,
    },
    doneLabel: {
      type: String,
      required: true,
      default: "Done",
    },
    snoozeLabel: {
      type: String,
      required: true,
      default: "Later",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Category ||
  mongoose.model("Category", CategorySchema);
