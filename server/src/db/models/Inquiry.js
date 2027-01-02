import mongoose from "mongoose";

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    topic: {
      type: String,
      enum: ["listing-update", "provider-onboarding", "support", "partnership"],
      required: true,
    },
    county: { type: String, trim: true },
    facilityName: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export default mongoose.model("Inquiry", inquirySchema);
