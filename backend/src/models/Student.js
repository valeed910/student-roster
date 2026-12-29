const mongoose = require("mongoose");
const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: Number, required: true, min: 1 },
    className: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);
studentSchema.index({ className: 1, rollNo: 1 }, { unique: true });
module.exports = mongoose.model("Student", studentSchema);