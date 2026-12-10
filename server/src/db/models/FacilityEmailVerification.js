import mongoose from "mongoose";

const facilityEmailVerificationSchema = new mongoose.Schema({
  _id: String,
  verificationId: { type: mongoose.Schema.Types.ObjectId, required: true },
  digest: { type: String, required: true },
  attempts: { type: Number, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  nextSendAt: { type: Date, required: true },
});

const FacilityEmailVerification = mongoose.model("FacilityEmailVerification", facilityEmailVerificationSchema);

export default FacilityEmailVerification;
