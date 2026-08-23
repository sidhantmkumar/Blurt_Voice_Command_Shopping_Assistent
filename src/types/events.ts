import { GroceryCategory } from './catalog';

export type SpeechActionType =
  | 'ADD_ITEM'
  | 'AMEND_QTY'
  | 'REMOVE_ITEM'
  | 'TOGGLE_CHECK'
  | 'SUBSTITUTE_ITEM'
  | 'CLEAR_LIST'
  | 'REORDER_ITEM';

export interface SpeechEvent {
  id: string;
  timestamp: number;
  type: SpeechActionType;
  item: string;
  normalizedName: string;
  originalPhrase: string;
  hindiPhrase?: string;
  quantity: number;
  unit: string;
  category: GroceryCategory;
  aisle: number;
  estimatedPrice: number;
  confidence: number;
  provisional?: boolean;
  sourceUtterance: string;
  notes?: string;
  substituteFor?: string;
  previousQty?: number;
}

export interface MaterializedItem {
  id: string;
  name: string;
  originalSpokenName: string;
  hindiTerm?: string;
  quantity: number;
  unit: string;
  category: GroceryCategory;
  aisle: number;
  estimatedPrice: number;
  checked: boolean;
  checkedAt?: number;
  addedAt: number;
  updatedAt: number;
  confidence: number;
  isProvisional?: boolean;
  availableSubstitutes: string[];
  notes?: string;
  eventId: string;
}

export type AppMode = 'kitchen' | 'store';

export interface DisambiguationOption {
  item: string;
  category: GroceryCategory;
  price: number;
  unit: string;
  reason: string;
}

export interface ParseResult {
  events: SpeechEvent[];
  rawTranscript: string;
  isInterim: boolean;
  isSelfCorrection: boolean;
  isCodeSwitched: boolean;
  detectedHindiWords: string[];
  disambiguation?: DisambiguationOption[];
  feedbackMessage?: string;
}
