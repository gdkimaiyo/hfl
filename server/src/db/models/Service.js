import mongoose from "mongoose";

const { Schema } = mongoose;

const serviceSchema = new Schema({
  facilityId: { type: Schema.Types.ObjectId, ref: "facilities", required: true, index: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  offers: { type: [{ type: String, trim: true }], default: undefined },
});

const ServiceModel = mongoose.model("Service", serviceSchema);

export default ServiceModel;
