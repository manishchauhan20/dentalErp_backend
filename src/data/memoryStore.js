export const store = {
  settings: {
    clinicName: 'DentalERP',
    modules: {
      'dashboard-overview': { enabled: true, locked: false },
      'patient-records': { enabled: true, locked: false },
      'appointment-calendar': { enabled: true, locked: false },
      'clinical-treatment': { enabled: true, locked: false },
      'billing-invoicing': { enabled: true, locked: false },
      inventory: { enabled: true, locked: false },
      'admin-panel': { enabled: true, locked: true },
    },
    rolePermissions: {
      admin: ['dashboard-overview', 'patient-records', 'appointment-calendar', 'clinical-treatment', 'billing-invoicing', 'inventory', 'admin-panel'],
      reception: ['dashboard-overview', 'patient-records', 'appointment-calendar'],
      doctor: ['dashboard-overview', 'patient-records', 'appointment-calendar', 'clinical-treatment'],
      billing: ['dashboard-overview', 'billing-invoicing'],
      inventory: ['dashboard-overview', 'inventory'],
    },
  },
  users: [],
  patients: [
    {
      _id: 'p1',
      name: 'Aarav Patel',
      age: 34,
      gender: 'Male',
      phone: '+1 555 0198',
      medicalHistory: { diabetes: false, hypertension: true, allergies: false },
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'p2',
      name: 'Sofia Martinez',
      age: 29,
      gender: 'Female',
      phone: '+1 555 0112',
      medicalHistory: { diabetes: false, hypertension: false, allergies: true },
      createdAt: new Date().toISOString(),
    },
  ],
  appointments: [
    { _id: 'a1', doctor: 'Dr. Maya Carter', time: '09:00 AM', patientName: 'Aarav Patel', room: 'Operatory 2', status: 'Scheduled' },
    { _id: 'a2', doctor: 'Dr. Leo Bennett', time: '10:30 AM', patientName: 'Sofia Martinez', room: 'Operatory 1', status: 'Checked In' },
  ],
  toothTreatments: [
    { _id: 't1', toothNumber: 3, treatment: 'Root Canal', status: 'pending' },
    { _id: 't2', toothNumber: 19, treatment: 'Cavity Filling', status: 'completed' },
  ],
  bills: [
    { _id: 'b1', invoiceNo: 'INV-20260527-0001', patientName: 'Aarav Patel', treatmentDone: 'Root Canal', totalAmount: 850, discountAmount: 50, taxAmount: 0, paidAmount: 500, paymentMode: 'UPI', notes: '' },
    { _id: 'b2', invoiceNo: 'INV-20260527-0002', patientName: 'Sofia Martinez', treatmentDone: 'Cavity Filling', totalAmount: 220, discountAmount: 0, taxAmount: 0, paidAmount: 220, paymentMode: 'Card', notes: '' },
  ],
  inventory: [
    { _id: 'i1', item: 'Composite Resin', stock: 42, unit: 'packs', reorderLevel: 10 },
    { _id: 'i2', item: 'Anesthetic Cartridges', stock: 18, unit: 'boxes', reorderLevel: 20 },
    { _id: 'i3', item: 'Sterile Gloves', stock: 210, unit: 'pairs', reorderLevel: 50 },
  ],
};

export function makeId(prefix) {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}
