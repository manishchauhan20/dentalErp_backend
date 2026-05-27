import mongoose from 'mongoose';

const billSchema = new mongoose.Schema(
  {
    patientName: { type: String, required: true, trim: true },
    treatmentDone: { type: String, required: true, trim: true },
    totalAmount: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    paidAmount: { type: Number, required: true, min: 0 },
    invoiceNo: { type: String, trim: true },
    paymentMode: { type: String, default: 'Cash', trim: true },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true },
);

export default mongoose.model('Bill', billSchema);
