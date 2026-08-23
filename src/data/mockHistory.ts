import { RepurchaseSuggestion } from '../types/suggestions';
import { GROCERY_CATALOG } from './groceryCatalog';

export interface PurchaseHistoryEntry {
  itemId: string;
  name: string;
  purchaseDates: string[]; // ISO date strings
  averageIntervalDays: number;
  lastPurchasedDaysAgo: number;
}

export const MOCK_PURCHASE_HISTORY: PurchaseHistoryEntry[] = [
  {
    itemId: 'dairy-milk-whole',
    name: 'Amul Taaza / Full Cream Fresh Milk',
    purchaseDates: ['2026-08-01', '2026-08-07', '2026-08-14'],
    averageIntervalDays: 3,
    lastPurchasedDaysAgo: 5, // Overdue by 2 days!
  },
  {
    itemId: 'bake-white-bread',
    name: 'Harvest Gold White Sandwich Bread',
    purchaseDates: ['2026-08-08', '2026-08-12', '2026-08-18'],
    averageIntervalDays: 4,
    lastPurchasedDaysAgo: 5, // Overdue by 1 day!
  },
  {
    itemId: 'dairy-eggs-dozen',
    name: 'Fresh Farm White Eggs',
    purchaseDates: ['2026-08-05', '2026-08-11', '2026-08-17'],
    averageIntervalDays: 6,
    lastPurchasedDaysAgo: 6, // Due today!
  },
  {
    itemId: 'prod-bananas',
    name: 'Robusta Fresh Bananas',
    purchaseDates: ['2026-08-09', '2026-08-14', '2026-08-19'],
    averageIntervalDays: 4,
    lastPurchasedDaysAgo: 3, // Due in 1 day!
  },
  {
    itemId: 'dairy-curd-dahi',
    name: 'Mother Dairy / Amul Masti Dahi',
    purchaseDates: ['2026-08-02', '2026-08-08', '2026-08-15'],
    averageIntervalDays: 4,
    lastPurchasedDaysAgo: 7, // Overdue by 3 days!
  },
  {
    itemId: 'bev-chai-patti',
    name: 'Wagh Bakri / Red Label CTC Tea',
    purchaseDates: ['2026-07-10', '2026-07-28'],
    averageIntervalDays: 16,
    lastPurchasedDaysAgo: 24, // Overdue by 8 days!
  }
];

export function getCalculatedRepurchaseSuggestions(): RepurchaseSuggestion[] {
  return MOCK_PURCHASE_HISTORY.map((entry) => {
    const catalogItem = GROCERY_CATALOG.find((i) => i.id === entry.itemId) || {
      id: entry.itemId,
      name: entry.name,
      hindiNames: [],
      category: 'Pantry & Spices',
      aisle: 4,
      aisleName: 'Pantry',
      price: 60,
      unit: 'pack',
      tags: [],
      icon: '🛒'
    };

    const daysOverdue = entry.lastPurchasedDaysAgo - entry.averageIntervalDays;
    let status: 'overdue' | 'due-today' | 'upcoming' = 'upcoming';
    let reason = '';

    if (daysOverdue > 0) {
      status = 'overdue';
      reason = `Bought every ~${entry.averageIntervalDays} days • Last added ${entry.lastPurchasedDaysAgo} days ago (${daysOverdue}d overdue)`;
    } else if (daysOverdue === 0) {
      status = 'due-today';
      reason = `Bought every ~${entry.averageIntervalDays} days • Last added ${entry.lastPurchasedDaysAgo} days ago (due today)`;
    } else {
      status = 'upcoming';
      reason = `Bought every ~${entry.averageIntervalDays} days • Last added ${entry.lastPurchasedDaysAgo} days ago (due in ${Math.abs(daysOverdue)}d)`;
    }

    return {
      item: catalogItem,
      avgIntervalDays: entry.averageIntervalDays,
      lastAddedDaysAgo: entry.lastPurchasedDaysAgo,
      daysOverdue,
      status,
      confidenceScore: Math.min(0.98, 0.7 + (entry.lastPurchasedDaysAgo / entry.averageIntervalDays) * 0.2),
      reason,
    };
  }).sort((a, b) => b.daysOverdue - a.daysOverdue);
}
