import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema(
  {
    item: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, trim: true },
    reorderLevel: { type: Number, default: 10, min: 0 },
  },
  { timestamps: true },
);

export default mongoose.model('InventoryItem', inventoryItemSchema);
