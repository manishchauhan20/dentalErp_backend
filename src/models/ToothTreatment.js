import mongoose from 'mongoose';

const toothTreatmentSchema = new mongoose.Schema(
  {
    toothNumber: { type: Number, required: true, min: 1, max: 32, unique: true },
    treatment: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  },
  { timestamps: true },
);

export default mongoose.model('ToothTreatment', toothTreatmentSchema);
