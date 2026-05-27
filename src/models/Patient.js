import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0 },
    gender: { type: String, required: true },
    phone: { type: String, required: true, trim: true },
    medicalHistory: {
      diabetes: { type: Boolean, default: false },
      hypertension: { type: Boolean, default: false },
      allergies: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

export default mongoose.model('Patient', patientSchema);
