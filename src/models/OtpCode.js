import mongoose from "mongoose";

const OtpCodeSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  code: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export default mongoose.models.OtpCode || mongoose.model("OtpCode", OtpCodeSchema);
