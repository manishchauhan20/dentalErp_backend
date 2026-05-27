import Appointment from '../models/Appointment.js';
import Bill from '../models/Bill.js';
import InventoryItem from '../models/InventoryItem.js';
import Patient from '../models/Patient.js';
import ToothTreatment from '../models/ToothTreatment.js';
import { store } from '../data/memoryStore.js';
import { mongoReady } from './crud.js';
import { getSettings } from './settings.js';

async function loadCollection(Model, fallback) {
  if (mongoReady()) return Model.find().lean();
  return fallback;
}

export async function buildClinicSnapshot() {
  const [settings, patients, appointments, treatments, bills, inventory] = await Promise.all([
    getSettings(),
    loadCollection(Patient, store.patients),
    loadCollection(Appointment, store.appointments),
    loadCollection(ToothTreatment, store.toothTreatments),
    loadCollection(Bill, store.bills),
    loadCollection(InventoryItem, store.inventory),
  ]);

  const totalBilled = bills.reduce((sum, bill) => sum + Number(bill.totalAmount || 0), 0);
  const collected = bills.reduce((sum, bill) => sum + Number(bill.paidAmount || 0), 0);
  const outstanding = totalBilled - collected;
  const lowStockItems = inventory.filter((item) => Number(item.stock || 0) <= Number(item.reorderLevel || 0));
  const pendingTreatments = treatments.filter((item) => item.status === 'pending');
  const checkedIn = appointments.filter((item) => item.status === 'Checked In').length;
  const completed = appointments.filter((item) => item.status === 'Completed').length;
  const cancelled = appointments.filter((item) => item.status === 'Cancelled').length;
  const enabledModules = Object.values(settings.modules || {}).filter((module) => module.enabled).length;

  return {
    generatedAt: new Date().toISOString(),
    totals: {
      patients: patients.length,
      appointments: appointments.length,
      treatments: treatments.length,
      bills: bills.length,
      inventory: inventory.length,
      enabledModules,
    },
    operations: {
      checkedIn,
      completed,
      cancelled,
      chairUtilization: appointments.length ? Math.round(((checkedIn + completed) / appointments.length) * 100) : 0,
      pendingTreatments: pendingTreatments.length,
    },
    revenue: {
      totalBilled,
      collected,
      outstanding,
      collectionRate: totalBilled ? Math.round((collected / totalBilled) * 100) : 0,
    },
    inventory: {
      lowStockCount: lowStockItems.length,
      lowStockItems: lowStockItems.map((item) => ({
        item: item.item,
        stock: Number(item.stock || 0),
        reorderLevel: Number(item.reorderLevel || 0),
        unit: item.unit,
      })),
    },
  };
}

export function generateAiInsights(snapshot) {
  const insights = [];

  if (snapshot.revenue.outstanding > 0) {
    insights.push({
      type: 'Revenue',
      priority: snapshot.revenue.collectionRate < 60 ? 'high' : 'medium',
      title: 'Follow up on open receivables',
      detail: `₹${snapshot.revenue.outstanding} is still pending. Collection rate is ${snapshot.revenue.collectionRate}%.`,
      action: 'Open Billing and mark completed payments before closing the day.',
    });
  }

  if (snapshot.inventory.lowStockCount > 0) {
    insights.push({
      type: 'Inventory',
      priority: 'high',
      title: 'Low stock items need reorder',
      detail: `${snapshot.inventory.lowStockCount} item(s) are at or below reorder level.`,
      action: `Reorder ${snapshot.inventory.lowStockItems.map((item) => item.item).join(', ')}.`,
    });
  }

  if (snapshot.operations.pendingTreatments > 0) {
    insights.push({
      type: 'Clinical',
      priority: 'medium',
      title: 'Pending clinical work exists',
      detail: `${snapshot.operations.pendingTreatments} tooth treatment record(s) are still pending.`,
      action: 'Review Clinical Treatment and schedule follow-up appointments.',
    });
  }

  if (snapshot.operations.cancelled > 0) {
    insights.push({
      type: 'Appointments',
      priority: 'medium',
      title: 'Cancelled visits can be recovered',
      detail: `${snapshot.operations.cancelled} appointment(s) are cancelled.`,
      action: 'Call cancelled patients and offer the next available chair slot.',
    });
  }

  if (snapshot.operations.chairUtilization < 50 && snapshot.totals.appointments > 0) {
    insights.push({
      type: 'Operations',
      priority: 'low',
      title: 'Chair utilization is low',
      detail: `Current utilization signal is ${snapshot.operations.chairUtilization}%.`,
      action: 'Use reminders and same-day follow-ups to fill unused capacity.',
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: 'Clinic',
      priority: 'low',
      title: 'Clinic looks stable',
      detail: 'No urgent revenue, inventory, appointment, or clinical risks were detected.',
      action: 'Keep monitoring daily workload and collections.',
    });
  }

  return insights;
}

export function answerAdminQuestion(question, snapshot, insights) {
  const text = String(question || '').toLowerCase();
  if (!text.trim()) return 'Ask about revenue, appointments, stock, treatments, or module controls.';

  if (text.includes('revenue') || text.includes('bill') || text.includes('payment') || text.includes('money')) {
    return `Revenue summary: ₹${snapshot.revenue.totalBilled} billed, ₹${snapshot.revenue.collected} collected, and ₹${snapshot.revenue.outstanding} outstanding. Focus on open receivables first.`;
  }

  if (text.includes('stock') || text.includes('inventory')) {
    if (!snapshot.inventory.lowStockCount) return 'Inventory looks healthy. No item is below reorder level right now.';
    return `Inventory needs attention: ${snapshot.inventory.lowStockItems.map((item) => `${item.item} (${item.stock}/${item.reorderLevel} ${item.unit})`).join(', ')}.`;
  }

  if (text.includes('appointment') || text.includes('chair')) {
    return `Appointments summary: ${snapshot.totals.appointments} total, ${snapshot.operations.checkedIn} checked in, ${snapshot.operations.completed} completed, ${snapshot.operations.cancelled} cancelled. Chair utilization signal is ${snapshot.operations.chairUtilization}%.`;
  }

  if (text.includes('treatment') || text.includes('clinical')) {
    return `Clinical summary: ${snapshot.operations.pendingTreatments} treatment record(s) are pending. Review pending teeth and schedule follow-ups.`;
  }

  if (text.includes('module') || text.includes('disable') || text.includes('enable')) {
    return `${snapshot.totals.enabledModules} admin modules are enabled. You can enable or disable ERP modules from Module Access in this panel.`;
  }

  const topInsight = insights.find((item) => item.priority === 'high') || insights[0];
  return `${topInsight.title}: ${topInsight.detail} Suggested action: ${topInsight.action}`;
}
