import mongoose from "mongoose";

const centerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    workingHours: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        return ret;
      }
    }
  }
);

export const Center =
  mongoose.models.Center || mongoose.model("Center", centerSchema);
