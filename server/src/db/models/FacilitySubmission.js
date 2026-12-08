import mongoose from "mongoose";

const facilitySubmissionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: false },
  type: { type: String, required: true },
  level: { type: Number, required: true },
  state: { type: String, required: true },
  city: { type: String, required: true },
  address: { type: String, required: true },
  contactEmail: { type: String, required: true },
  isConfirmed: { type: Boolean, required: true, default: false },
  created: { type: Date, default: Date.now },
});

const FacilitySubmission = mongoose.model("FacilitySubmission", facilitySubmissionSchema);

export default FacilitySubmission;
