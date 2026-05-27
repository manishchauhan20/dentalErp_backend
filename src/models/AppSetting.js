import mongoose from 'mongoose';

const moduleSettingSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    locked: { type: Boolean, default: false },
  },
  { _id: false },
);

const appSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    clinicName: { type: String, default: 'DentalERP' },
    modules: {
      type: Map,
      of: moduleSettingSchema,
      default: {},
    },
    rolePermissions: {
      type: Map,
      of: [String],
      default: {},
    },
  },
  { timestamps: true },
);

export default mongoose.model('AppSetting', appSettingSchema);
