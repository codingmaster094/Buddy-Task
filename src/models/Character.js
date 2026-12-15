import mongoose from "mongoose";

const CharacterSchema = new mongoose.Schema(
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
    avatar: {
      type: String,
      required: true,
    },
    videoFile: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Character ||
  mongoose.model("Character", CharacterSchema);
