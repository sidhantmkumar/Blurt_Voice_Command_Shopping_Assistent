import { SpeechEvent, MaterializedItem, AppMode } from '../types/events';
import { GROCERY_CATALOG, findCatalogItemByName } from '../data/groceryCatalog';

const LOCAL_STORAGE_KEY = 'blurt_event_stream_v2_inr';

export interface EventStoreState {
  events: SpeechEvent[];
  timeTravelIndex: number;
  mode: AppMode;
  currentStoreItemIndex: number;
}

// Initial seed events demonstrating Indian market items with ₹ INR pricing
export const INITIAL_SEED_EVENTS: SpeechEvent[] = [
  {
    id: 'evt_seed_1',
    timestamp: Date.now() - 3600000 * 2,
    type: 'ADD_ITEM',
    item: 'Amul Taaza / Full Cream Fresh Milk',
    normalizedName: 'Amul Taaza / Full Cream Fresh Milk',
    originalPhrase: 'do litre doodh',
    hindiPhrase: 'doodh',
    quantity: 2,
    unit: 'L',
    category: 'Dairy & Eggs',
    aisle: 3,
    estimatedPrice: 66,
    confidence: 0.98,
    sourceUtterance: 'do litre doodh and 2 loaves of bread',
  },
  {
    id: 'evt_seed_2',
    timestamp: Date.now() - 3600000 * 2 + 1000,
    type: 'ADD_ITEM',
    item: 'Harvest Gold White Sandwich Bread',
    normalizedName: 'Harvest Gold White Sandwich Bread',
    originalPhrase: 'two loaves of bread',
    hindiPhrase: 'bread',
    quantity: 2,
    unit: 'loaf',
    category: 'Bakery',
    aisle: 2,
    estimatedPrice: 45,
    confidence: 0.95,
    sourceUtterance: 'do litre doodh and 2 loaves of bread',
  },
  {
    id: 'evt_seed_3',
    timestamp: Date.now() - 3600000 * 2 + 2000,
    type: 'AMEND_QTY',
    item: 'Harvest Gold White Sandwich Bread',
    normalizedName: 'Harvest Gold White Sandwich Bread',
    originalPhrase: 'actually make that one',
    hindiPhrase: 'bread',
    quantity: 1,
    previousQty: 2,
    unit: 'loaf',
    category: 'Bakery',
    aisle: 2,
    estimatedPrice: 45,
    confidence: 0.97,
    sourceUtterance: 'actually make that one',
    notes: 'Self-corrected from 2 to 1',
  },
  {
    id: 'evt_seed_4',
    timestamp: Date.now() - 3600000 * 2 + 3000,
    type: 'ADD_ITEM',
    item: 'Mother Dairy / Amul Masti Dahi',
    normalizedName: 'Mother Dairy / Amul Masti Dahi',
    originalPhrase: 'dahi bhi le lena',
    hindiPhrase: 'dahi',
    quantity: 1,
    unit: 'tub',
    category: 'Dairy & Eggs',
    aisle: 3,
    estimatedPrice: 40,
    confidence: 0.94,
    sourceUtterance: 'dahi bhi le lena',
  },
  {
    id: 'evt_seed_5',
    timestamp: Date.now() - 3600000 * 1,
    type: 'ADD_ITEM',
    item: 'Shimla Royal Apples',
    normalizedName: 'Shimla Royal Apples',
    originalPhrase: 'ek kilo seb',
    hindiPhrase: 'seb',
    quantity: 1,
    unit: 'kg',
    category: 'Produce',
    aisle: 1,
    estimatedPrice: 160,
    confidence: 0.96,
    sourceUtterance: 'ek kilo seb add karo',
  }
];

export function getStoredEvents(): SpeechEvent[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Filter out any legacy non-grocery stop-word items like 'Me', 'What', 'Is'
        const cleaned = parsed.filter(
          (e: SpeechEvent) => !['me', 'what', 'is', 'the', 'this', 'that'].includes(e.normalizedName.toLowerCase())
        );
        return cleaned.length > 0 ? cleaned : INITIAL_SEED_EVENTS;
      }
    }
  } catch (e) {
    console.error('Failed to load events from localStorage:', e);
  }
  return INITIAL_SEED_EVENTS;
}

export function saveEventsToStorage(events: SpeechEvent[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(events));
  } catch (e) {
    console.error('Failed to save events to localStorage:', e);
  }
}

// Pure Materialized View Function
export function computeMaterializedList(
  events: SpeechEvent[],
  timeTravelIndex: number = -1
): MaterializedItem[] {
  const activeEvents = timeTravelIndex >= 0 ? events.slice(0, timeTravelIndex + 1) : events;
  const itemMap = new Map<string, MaterializedItem>();

  for (const evt of activeEvents) {
    const itemKey = evt.normalizedName.toLowerCase();

    switch (evt.type) {
      case 'ADD_ITEM': {
        const existing = itemMap.get(itemKey);
        const catalogEntry = findCatalogItemByName(evt.normalizedName);
        const availableSubstitutes = catalogEntry?.substitutes || [];

        if (existing) {
          existing.quantity += evt.quantity;
          existing.updatedAt = evt.timestamp;
          existing.confidence = Math.max(existing.confidence, evt.confidence);
          existing.isProvisional = evt.provisional;
          if (evt.hindiPhrase) existing.hindiTerm = evt.hindiPhrase;
        } else {
          itemMap.set(itemKey, {
            id: 'item_' + evt.normalizedName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
            name: evt.normalizedName,
            originalSpokenName: evt.originalPhrase,
            hindiTerm: evt.hindiPhrase,
            quantity: evt.quantity,
            unit: evt.unit,
            category: evt.category,
            aisle: evt.aisle,
            estimatedPrice: evt.estimatedPrice,
            checked: false,
            addedAt: evt.timestamp,
            updatedAt: evt.timestamp,
            confidence: evt.confidence,
            isProvisional: evt.provisional,
            availableSubstitutes,
            notes: evt.notes,
            eventId: evt.id,
          });
        }
        break;
      }

      case 'AMEND_QTY': {
        const existing = itemMap.get(itemKey);
        if (existing) {
          existing.quantity = evt.quantity;
          existing.unit = evt.unit || existing.unit;
          existing.updatedAt = evt.timestamp;
          existing.notes = evt.notes;
          existing.isProvisional = evt.provisional;
        }
        break;
      }

      case 'REMOVE_ITEM': {
        itemMap.delete(itemKey);
        break;
      }

      case 'TOGGLE_CHECK': {
        const existing = itemMap.get(itemKey);
        if (existing) {
          existing.checked = !existing.checked;
          existing.checkedAt = existing.checked ? evt.timestamp : undefined;
          existing.updatedAt = evt.timestamp;
        }
        break;
      }

      case 'SUBSTITUTE_ITEM': {
        if (evt.substituteFor) {
          itemMap.delete(evt.substituteFor.toLowerCase());
        }
        const catalogEntry = findCatalogItemByName(evt.normalizedName);
        itemMap.set(itemKey, {
          id: 'item_' + evt.normalizedName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
          name: evt.normalizedName,
          originalSpokenName: evt.originalPhrase,
          hindiTerm: evt.hindiPhrase,
          quantity: evt.quantity,
          unit: evt.unit,
          category: evt.category,
          aisle: evt.aisle,
          estimatedPrice: evt.estimatedPrice,
          checked: false,
          addedAt: evt.timestamp,
          updatedAt: evt.timestamp,
          confidence: evt.confidence,
          isProvisional: evt.provisional,
          availableSubstitutes: catalogEntry?.substitutes || [],
          notes: `Substituted for ${evt.substituteFor}`,
          eventId: evt.id,
        });
        break;
      }

      case 'CLEAR_LIST': {
        itemMap.clear();
        break;
      }
    }
  }

  return Array.from(itemMap.values());
}
