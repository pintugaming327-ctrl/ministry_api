const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const ministrySchema = new mongoose.Schema(
  {
    id: { type: String, default: randomUUID, unique: true, index: true },
    ministry_name: { type: String, required: true, trim: true },
    status: { type: Number, enum: [0, 1], default: 0 }, // 0 = active, 1 = inactive
    tenantId: { type: String, required: true, trim: true, index: true },
  },
  { timestamps: true }
);

// Same ministry name cannot repeat within one tenant
ministrySchema.index({ tenantId: 1, ministry_name: 1 }, { unique: true });

// Hide Mongo internals in API responses
ministrySchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Ministry", ministrySchema);
