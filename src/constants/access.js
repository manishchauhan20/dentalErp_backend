export const moduleLabels = {
  'dashboard-overview': 'Dashboard Overview',
  'patient-records': 'Patient Records',
  'appointment-calendar': 'Appointment Calendar',
  'clinical-treatment': 'Clinical Treatment',
  'billing-invoicing': 'Billing & Invoicing',
  inventory: 'Inventory',
  'admin-panel': 'Admin Panel',
};

export const defaultRolePermissions = {
  admin: ['dashboard-overview', 'patient-records', 'appointment-calendar', 'clinical-treatment', 'billing-invoicing', 'inventory', 'admin-panel'],
  reception: ['dashboard-overview', 'patient-records', 'appointment-calendar'],
  doctor: ['dashboard-overview', 'patient-records', 'appointment-calendar', 'clinical-treatment'],
  billing: ['dashboard-overview', 'billing-invoicing'],
  inventory: ['dashboard-overview', 'inventory'],
};

export const defaultModuleSettings = Object.fromEntries(
  Object.keys(moduleLabels).map((id) => [id, { enabled: true, locked: id === 'admin-panel' }]),
);

export const roleOptions = [
  { id: 'admin', label: 'Admin' },
  { id: 'reception', label: 'Reception' },
  { id: 'doctor', label: 'Doctor' },
  { id: 'billing', label: 'Billing' },
  { id: 'inventory', label: 'Inventory' },
];
