import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    doctor: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    patientName: { type: String, required: true, trim: true },
    room: { type: String, default: 'Operatory 1' },
    status: { type: String, enum: ['Scheduled', 'Checked In', 'Completed', 'Cancelled'], default: 'Scheduled' },
  },
  { timestamps: true },
);

export default mongoose.model('Appointment', appointmentSchema);
