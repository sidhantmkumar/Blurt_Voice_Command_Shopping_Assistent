import { GroceryItem } from './catalog';

export interface RepurchaseSuggestion {
  item: GroceryItem;
  avgIntervalDays: number;
  lastAddedDaysAgo: number;
  daysOverdue: number;
  status: 'overdue' | 'due-today' | 'upcoming';
  confidenceScore: number;
  reason: string;
}

export interface SeasonalSuggestion {
  item: GroceryItem;
  seasonTag: string;
  seasonHeadline: string;
  discountNote?: string;
}

export interface SubstituteOption {
  originalName: string;
  substituteItem: GroceryItem;
  dietaryReason: string;
}
