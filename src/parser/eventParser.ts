import { SpeechEvent, ParseResult, DisambiguationOption } from '../types/events';
import { GroceryCategory } from '../types/catalog';
import {
  HINGLISH_GROCERY_VOCABULARY,
  HINDI_NUMBER_MAP,
  UNIT_NORMALIZATION_MAP,
} from './hinglishDict';
import { findCatalogItemByName, GROCERY_CATALOG } from '../data/groceryCatalog';

function generateId(): string {
  return 'evt_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36);
}

// Common conversational filler prefixes to strip
const FILLER_PREFIXES = [
  /^okay\s+we\s+need\s+/i,
  /^we\s+need\s+/i,
  /^i\s+need\s+/i,
  /^please\s+add\s+/i,
  /^add\s+/i,
  /^buy\s+/i,
  /^get\s+/i,
  /^can\s+you\s+add\s+/i,
  /^let's\s+get\s+/i,
  /^humko\s+chahiye\s+/i,
  /^mujhe\s+chahiye\s+/i,
  /^humko\s+/i,
  /^mujhe\s+/i,
  /^list\s+me\s+daal\s+do\s+/i,
  /^list\s+mein\s+daal\s+do\s+/i,
  /^daal\s+do\s+/i,
  /^hume\s+/i,
  /^humein\s+/i,
];

// Common conversational suffixes to strip
const FILLER_SUFFIXES = [
  /\s+bhi\s+le\s+lena$/i,
  /\s+bhi\s+lena\s+hai$/i,
  /\s+le\s+lena$/i,
  /\s+lena\s+hai$/i,
  /\s+daal\s+do$/i,
  /\s+add\s+karo$/i,
  /\s+add\s+kar\s+do$/i,
  /\s+rakh\s+lo$/i,
  /\s+chahiye$/i,
  /\s+please$/i,
  /\s+to\s+my\s+list$/i,
  /\s+to\s+the\s+list$/i,
  /\s+on\s+the\s+list$/i,
  /\s+from\s+my\s+list$/i,
];

// Known Hindi tokens for code-switch detection
const HINDI_MARKER_WORDS = new Set([
  'doodh', 'dood', 'dahi', 'curd', 'ande', 'anda', 'pyaaz', 'pyaz', 'tamatar',
  'aloo', 'alu', 'paneer', 'makkhan', 'makhan', 'ghee', 'chawal', 'atta', 'aatta',
  'dal', 'daal', 'sarson', 'tel', 'cheeni', 'chini', 'gud', 'gur', 'namak',
  'haldi', 'jeera', 'chai', 'patti', 'biscuit', 'biscut', 'bhujia', 'namkeen',
  'badam', 'kela', 'kele', 'seb', 'aam', 'nimbu', 'kheera', 'bhindi', 'maggi',
  'ek', 'do', 'doh', 'teen', 'chaar', 'char', 'paanch', 'panch', 'chhe', 'saat', 'aath', 'nau', 'das',
  'adha', 'aadha', 'dedh', 'dhai', 'darjan',
  'aur', 'bhi', 'lena', 'le', 'hai', 'daal', 'karo', 'hata', 'mat', 'chahiye',
  'sath', 'me', 'mein', 'pehle', 'agla', 'badal', 'humko', 'mujhe', 'hume', 'humein'
]);

// Comprehensive set of NON-GROCERY Stop Words (English & Hindi) to NEVER add as grocery items
export const NON_GROCERY_STOP_WORDS = new Set([
  // English Stop Words & Conversational Fillers
  'what', 'is', 'are', 'was', 'were', 'am', 'be', 'been', 'being',
  'me', 'my', 'mine', 'myself', 'you', 'your', 'yours', 'yourself',
  'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself',
  'it', 'its', 'itself', 'we', 'us', 'our', 'ours', 'ourselves',
  'they', 'them', 'their', 'theirs', 'themselves',
  'this', 'that', 'these', 'those', 'the',
  'and', 'or', 'but', 'if', 'because', 'as', 'until', 'while',
  'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'above', 'below',
  'to', 'from', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under',
  'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where',
  'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
  'so', 'than', 'too', 'very', 'can', 'will', 'just', 'don', 'should',
  'now', 'tell', 'say', 'speak', 'listen', 'list', 'item', 'items',
  'shopping', 'buy', 'need', 'want', 'get', 'add', 'take', 'bring',
  'put', 'keep', 'hello', 'hi', 'hey', 'ok', 'okay', 'please',
  'thank', 'thanks', 'yes', 'sure', 'great', 'good', 'fine', 'thing', 'things',
  'like', 'also', 'maybe', 'actually', 'wait', 'scratch', 'make', 'change',

  // Hindi / Hinglish Stop Words & Pronouns (excluding number words like 'do', 'ek', etc.)
  'kya', 'kyu', 'kyun', 'kaise', 'kab', 'kahan', 'kaha', 'kon', 'kaun',
  'hai', 'hain', 'ho', 'tha', 'thi', 'the', 'hoga', 'hogi', 'hoge',
  'karo', 'kar', 'karna', 'karke', 'karta', 'karti', 'karte',
  'dijiye', 'deta', 'deti', 'dete',
  'lena', 'liya', 'leta', 'leti', 'lete', 'lelo',
  'rakho', 'rakh', 'rakhna', 'daalo', 'daalna',
  'mat', 'nahi', 'nahin', 'na', 'bhi', 'aur', 'sath', 'mein', 'me',
  'ka', 'ki', 'ke', 'ko', 'se', 'par', 'pe', 'tak',
  'ye', 'yeh', 'wo', 'woh', 'isse', 'usse', 'unka', 'unki', 'unke',
  'iska', 'iski', 'iske', 'mera', 'meri', 'mere', 'mujhe', 'mujhko',
  'hum', 'humko', 'hume', 'humein', 'hamara', 'hamari', 'hamare',
  'tum', 'tumhara', 'tumhari', 'tumhare', 'tujhe',
  'aap', 'aapka', 'aapki', 'aapke', 'apna', 'apni', 'apne',
  'chahiye', 'lagta', 'lagti', 'lagte', 'raha', 'rahi', 'rahe',
  'batao', 'dikhao', 'bol', 'bolo', 'sun', 'suno',
  'theek', 'accha', 'achha', 'kuch', 'thoda', 'thodi', 'sab', 'sabhi',
  'badal', 'hata', 'hatao'
]);

// Build a fast lookup dictionary of all known single & multi-word grocery items (sorted longest first)
const ALL_KNOWN_ITEMS = (() => {
  const map = new Map<string, { englishName: string; hindiTerm?: string; category: GroceryCategory; unit: string; price: number; aisle: number }>();

  // 1. From Hinglish dict
  for (const [k, v] of Object.entries(HINGLISH_GROCERY_VOCABULARY)) {
    map.set(k.toLowerCase(), {
      englishName: v.englishName,
      hindiTerm: v.hindiTerm,
      category: v.category,
      unit: v.defaultUnit,
      price: v.estimatedPrice,
      aisle: v.aisle,
    });
  }

  // 2. From Grocery Catalog
  for (const cat of GROCERY_CATALOG) {
    map.set(cat.name.toLowerCase(), {
      englishName: cat.name,
      category: cat.category,
      unit: cat.unit,
      price: cat.price,
      aisle: cat.aisle,
    });
    for (const h of cat.hindiNames) {
      if (!map.has(h.toLowerCase())) {
        map.set(h.toLowerCase(), {
          englishName: cat.name,
          hindiTerm: h,
          category: cat.category,
          unit: cat.unit,
          price: cat.price,
          aisle: cat.aisle,
        });
      }
    }
  }

  // Sort keys by length descending so longer multi-word phrases match first ("hari mirch" before "mirch")
  const sortedKeys = Array.from(map.keys()).sort((a, b) => b.length - a.length);
  return { map, sortedKeys };
})();

interface ExtractedQuantityAndUnit {
  quantity: number;
  unit: string;
  consumedTokens: number;
}

export function extractQuantityAndUnitFromTokens(tokens: string[], startIndex = 0, defaultUnit = 'item'): ExtractedQuantityAndUnit {
  if (startIndex >= tokens.length) {
    return { quantity: 1, unit: defaultUnit, consumedTokens: 0 };
  }

  const token0 = tokens[startIndex]?.toLowerCase() || '';
  const token1 = tokens[startIndex + 1]?.toLowerCase() || '';
  const token2 = tokens[startIndex + 2]?.toLowerCase() || '';

  let quantity = 1;
  let unit = defaultUnit;
  let consumed = 0;

  // Check metric composite string e.g. "500g", "2kg", "2l", "1kg", "250g"
  const metricMatch = token0.match(/^(\d+(?:\.\d+)?)\s*(kg|kgs|kilo|kilos|g|gm|gms|gram|grams|l|ltr|litre|liters|liter|litres|lb|lbs|oz|packet|packets|pkt|box|bottle|bunch|dozen|loaf|loaves|tub|bag|pc|pcs)$/i);
  if (metricMatch) {
    quantity = parseFloat(metricMatch[1]);
    const rawUnit = metricMatch[2].toLowerCase();
    unit = UNIT_NORMALIZATION_MAP[rawUnit] || rawUnit;
    return { quantity, unit, consumedTokens: 1 };
  }

  // Check first token as number (digits or Hindi/English words)
  let matchedQty: number | undefined;
  if (!isNaN(parseFloat(token0))) {
    matchedQty = parseFloat(token0);
  } else if (HINDI_NUMBER_MAP[token0] !== undefined) {
    matchedQty = HINDI_NUMBER_MAP[token0];
  }

  if (matchedQty !== undefined) {
    quantity = matchedQty;
    consumed = 1;

    // Check if subsequent tokens are units
    if (token1) {
      if (token1 === 'loaves' && token2 === 'of') {
        unit = 'loaf';
        consumed = 3;
      } else if (token1 === 'packet' && (token2 === 'of' || token2 === 'ka' || token2 === 'ki')) {
        unit = 'packet';
        consumed = 3;
      } else if (token1 === 'bottle' && (token2 === 'of' || token2 === 'ka' || token2 === 'ki')) {
        unit = 'bottle';
        consumed = 3;
      } else if (token1 === 'bunch' && (token2 === 'of' || token2 === 'ka' || token2 === 'ki')) {
        unit = 'bunch';
        consumed = 3;
      } else if (token1 === 'kilo' && (token2 === 'ka' || token2 === 'ki' || token2 === 'gram' || token2 === 'grams')) {
        unit = 'kg';
        consumed = 3;
      } else if (UNIT_NORMALIZATION_MAP[token1]) {
        unit = UNIT_NORMALIZATION_MAP[token1];
        consumed = 2;
        if (token2 === 'of' || token2 === 'ka' || token2 === 'ki') {
          consumed = 3;
        }
      }
    }
  }

  return { quantity, unit, consumedTokens: consumed };
}

function resolveGroceryMetadata(rawItemName: string): {
  normalizedName: string;
  hindiPhrase?: string;
  category: GroceryCategory;
  unit: string;
  estimatedPrice: number;
  aisle: number;
} {
  const clean = rawItemName.trim().toLowerCase();

  // 1. Direct dictionary match
  const direct = ALL_KNOWN_ITEMS.map.get(clean);
  if (direct) {
    return {
      normalizedName: direct.englishName,
      hindiPhrase: direct.hindiTerm,
      category: direct.category,
      unit: direct.unit,
      estimatedPrice: direct.price,
      aisle: direct.aisle,
    };
  }

  // 2. Catalog match
  const catalogItem = findCatalogItemByName(clean);
  if (catalogItem) {
    const hindiMatch = catalogItem.hindiNames.find((h) => clean.includes(h.toLowerCase()));
    return {
      normalizedName: catalogItem.name,
      hindiPhrase: hindiMatch,
      category: catalogItem.category,
      unit: catalogItem.unit,
      estimatedPrice: catalogItem.price,
      aisle: catalogItem.aisle,
    };
  }

  // 3. Clean capitalization fallback
  const capitalized = clean
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    normalizedName: capitalized || 'Grocery Item',
    category: 'Produce',
    unit: 'item',
    estimatedPrice: 50,
    aisle: 1,
  };
}

export function parseUtterance(rawTranscript: string, isInterim = false): ParseResult {
  const trimmed = rawTranscript.trim();
  if (!trimmed) {
    return {
      events: [],
      rawTranscript,
      isInterim,
      isSelfCorrection: false,
      isCodeSwitched: false,
      detectedHindiWords: [],
    };
  }

  // Detect code-switched Hindi words
  const rawWords = trimmed.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/);
  const detectedHindiWords = rawWords.filter((w) => HINDI_MARKER_WORDS.has(w));
  const isCodeSwitched = detectedHindiWords.length > 0;

  const lowerAll = trimmed.toLowerCase();

  // Check for Store navigation commands
  if (/^(got it|check|checked|done|ho gaya|mil gaya|le liya|tick|check karo)$/i.test(lowerAll)) {
    return {
      events: [{
        id: generateId(),
        timestamp: Date.now(),
        type: 'TOGGLE_CHECK',
        item: '__CURRENT_STORE_ITEM__',
        normalizedName: 'Current Item',
        originalPhrase: trimmed,
        quantity: 1,
        unit: 'item',
        category: 'Produce',
        aisle: 1,
        estimatedPrice: 0,
        confidence: 0.99,
        provisional: isInterim,
        sourceUtterance: trimmed,
      }],
      rawTranscript,
      isInterim,
      isSelfCorrection: false,
      isCodeSwitched,
      detectedHindiWords,
      feedbackMessage: 'Checked item!',
    };
  }

  // Check for clear all command
  if (/^(clear list|clear all|sab hata do|delete all|empty list|list clear karo)$/i.test(lowerAll)) {
    return {
      events: [{
        id: generateId(),
        timestamp: Date.now(),
        type: 'CLEAR_LIST',
        item: 'All Items',
        normalizedName: 'All Items',
        originalPhrase: trimmed,
        quantity: 0,
        unit: '',
        category: 'Produce',
        aisle: 0,
        estimatedPrice: 0,
        confidence: 0.99,
        provisional: isInterim,
        sourceUtterance: trimmed,
      }],
      rawTranscript,
      isInterim,
      isSelfCorrection: false,
      isCodeSwitched,
      detectedHindiWords,
      feedbackMessage: 'Cleared entire shopping list',
    };
  }

  // Check for Remove Item command
  const removeMatch = trimmed.match(/^(?:remove|delete|scratch|hata do|hatao|mat lena)\s+(.+)$/i) ||
                      trimmed.match(/^(.+)\s+(?:remove karo|hata do|hatao|mat lena|delete karo)$/i);
  if (removeMatch) {
    const itemTarget = removeMatch[1].trim();
    if (!NON_GROCERY_STOP_WORDS.has(itemTarget.toLowerCase())) {
      const meta = resolveGroceryMetadata(itemTarget);
      return {
        events: [{
          id: generateId(),
          timestamp: Date.now(),
          type: 'REMOVE_ITEM',
          item: meta.normalizedName,
          normalizedName: meta.normalizedName,
          originalPhrase: itemTarget,
          hindiPhrase: meta.hindiPhrase,
          quantity: 0,
          unit: meta.unit,
          category: meta.category,
          aisle: meta.aisle,
          estimatedPrice: meta.estimatedPrice,
          confidence: 0.95,
          provisional: isInterim,
          sourceUtterance: trimmed,
        }],
        rawTranscript,
        isInterim,
        isSelfCorrection: false,
        isCodeSwitched,
        detectedHindiWords,
        feedbackMessage: `Removed ${meta.normalizedName}`,
      };
    }
  }

  // Check for Substitute command
  const subMatch = trimmed.match(/(?:substitute|replace)\s+(.+?)\s+(?:with|for)\s+(.+)/i) ||
                   trimmed.match(/(.+?)\s+ki jagah\s+(.+?)\s+(?:daal do|rakho|le lo)/i);
  if (subMatch) {
    const origTarget = subMatch[1].trim();
    const newTarget = subMatch[2].trim();
    const origMeta = resolveGroceryMetadata(origTarget);
    const newMeta = resolveGroceryMetadata(newTarget);

    return {
      events: [{
        id: generateId(),
        timestamp: Date.now(),
        type: 'SUBSTITUTE_ITEM',
        item: newMeta.normalizedName,
        normalizedName: newMeta.normalizedName,
        originalPhrase: newTarget,
        hindiPhrase: newMeta.hindiPhrase,
        quantity: 1,
        unit: newMeta.unit,
        category: newMeta.category,
        aisle: newMeta.aisle,
        estimatedPrice: newMeta.estimatedPrice,
        confidence: 0.94,
        provisional: isInterim,
        sourceUtterance: trimmed,
        substituteFor: origMeta.normalizedName,
      }],
      rawTranscript,
      isInterim,
      isSelfCorrection: true,
      isCodeSwitched,
      detectedHindiWords,
      feedbackMessage: `Replaced ${origMeta.normalizedName} with ${newMeta.normalizedName}`,
    };
  }

  // =========================================================================
  // ADVANCED MULTI-ITEM SCANNER & SELF-CORRECTION EVENT PIPELINE
  // =========================================================================
  const events: SpeechEvent[] = [];
  let isSelfCorrection = false;

  // Clean initial conversational fillers
  let workingText = trimmed;
  for (const prefix of FILLER_PREFIXES) {
    workingText = workingText.replace(prefix, '').trim();
  }

  // 1. First split by major clause & self-correction boundaries
  const rawClauses = workingText
    .split(/(?:,|\s+—\s+|\s+--\s+|\s+-\s+|\s+and\s+|\s+aur\s+|\s+plus\s+|\s+also\s+|\s+phir\s+|\s+sath\s+me\s+|\s+sath\s+mein\s+|\s+tatha\s+)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  let lastAddedEventIndex = -1;

  for (let clause of rawClauses) {
    // Strip trailing conversational suffixes
    for (const suffix of FILLER_SUFFIXES) {
      clause = clause.replace(suffix, '').trim();
    }
    if (!clause) continue;

    // Check for Self-Correction ("actually make that one", "no wait 3", "actually 1")
    const amendMatch = clause.match(/^(?:actually\s+make\s+(?:that|it)|no\s+wait\s+(?:make\s+(?:that|it))?|scratch\s+that\s+make\s+it|instead\s+make\s+it|make\s+that|make\s+it|badal\s+ke|nahi\s+wait|actually)\s+(.+)$/i);

    if (amendMatch && events.length > 0 && lastAddedEventIndex >= 0) {
      isSelfCorrection = true;
      const amendPayload = amendMatch[1].trim();
      const targetEvent = events[lastAddedEventIndex];
      const tokens = amendPayload.split(/\s+/);
      const extracted = extractQuantityAndUnitFromTokens(tokens, 0, targetEvent.unit);

      const prevQty = targetEvent.quantity;
      const newQty = extracted.quantity;

      const amendEvent: SpeechEvent = {
        id: generateId(),
        timestamp: Date.now(),
        type: 'AMEND_QTY',
        item: targetEvent.item,
        normalizedName: targetEvent.normalizedName,
        originalPhrase: clause,
        hindiPhrase: targetEvent.hindiPhrase,
        quantity: newQty,
        previousQty: prevQty,
        unit: extracted.unit !== 'item' ? extracted.unit : targetEvent.unit,
        category: targetEvent.category,
        aisle: targetEvent.aisle,
        estimatedPrice: targetEvent.estimatedPrice,
        confidence: 0.96,
        provisional: isInterim,
        sourceUtterance: trimmed,
        notes: `Self-corrected from ${prevQty} to ${newQty}`,
      };

      events.push(amendEvent);
      continue;
    }

    // Now, scan this clause for ALL valid grocery items
    const tokens = clause.split(/\s+/);
    let i = 0;

    while (i < tokens.length) {
      // 1. Check for quantity & unit prefix at current token index
      const qtyRes = extractQuantityAndUnitFromTokens(tokens, i, 'item');

      // If no quantity consumed (consumedTokens === 0), check if current token is a stop word
      if (qtyRes.consumedTokens === 0) {
        const currentToken = tokens[i].toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!currentToken || NON_GROCERY_STOP_WORDS.has(currentToken)) {
          i++;
          continue;
        }
      }

      let itemStartTokenIndex = i + qtyRes.consumedTokens;
      if (itemStartTokenIndex >= tokens.length) {
        break;
      }

      const rawItemToken = tokens[itemStartTokenIndex]?.toLowerCase().replace(/[^a-z0-9]/g, '') || '';
      if (!rawItemToken || NON_GROCERY_STOP_WORDS.has(rawItemToken)) {
        i = itemStartTokenIndex + 1;
        continue;
      }

      // Greedy match against known grocery items from itemStartTokenIndex forward (trying 3 words, 2 words, 1 word)
      let matchedItemMeta: { englishName: string; hindiTerm?: string; category: GroceryCategory; unit: string; price: number; aisle: number } | null = null;
      let matchedTokensCount = 0;

      for (let len = Math.min(3, tokens.length - itemStartTokenIndex); len >= 1; len--) {
        const candidatePhrase = tokens.slice(itemStartTokenIndex, itemStartTokenIndex + len).join(' ').toLowerCase();
        
        if (ALL_KNOWN_ITEMS.map.has(candidatePhrase)) {
          matchedItemMeta = ALL_KNOWN_ITEMS.map.get(candidatePhrase)!;
          matchedTokensCount = len;
          break;
        }

        const catMatch = findCatalogItemByName(candidatePhrase);
        if (catMatch) {
          const hindiMatch = catMatch.hindiNames.find((h) => candidatePhrase.includes(h.toLowerCase()));
          matchedItemMeta = {
            englishName: catMatch.name,
            hindiTerm: hindiMatch,
            category: catMatch.category,
            unit: catMatch.unit,
            price: catMatch.price,
            aisle: catMatch.aisle,
          };
          matchedTokensCount = len;
          break;
        }
      }

      if (matchedItemMeta) {
        // Matched a valid grocery item!
        const addEvent: SpeechEvent = {
          id: generateId(),
          timestamp: Date.now(),
          type: 'ADD_ITEM',
          item: matchedItemMeta.englishName,
          normalizedName: matchedItemMeta.englishName,
          originalPhrase: tokens.slice(i, itemStartTokenIndex + matchedTokensCount).join(' '),
          hindiPhrase: matchedItemMeta.hindiTerm,
          quantity: qtyRes.quantity,
          unit: qtyRes.unit !== 'item' ? qtyRes.unit : matchedItemMeta.unit,
          category: matchedItemMeta.category,
          aisle: matchedItemMeta.aisle,
          estimatedPrice: matchedItemMeta.price,
          confidence: isInterim ? 0.75 : 0.95,
          provisional: isInterim,
          sourceUtterance: trimmed,
        };

        events.push(addEvent);
        lastAddedEventIndex = events.length - 1;
        i = itemStartTokenIndex + matchedTokensCount;
      } else {
        // Only allow fallback IF user explicitly gave a quantity/unit (e.g. "2 packs of oats") AND noun is not a stop word
        if (qtyRes.consumedTokens > 0 && rawItemToken.length >= 3 && !NON_GROCERY_STOP_WORDS.has(rawItemToken)) {
          const singleWord = tokens[itemStartTokenIndex];
          const meta = resolveGroceryMetadata(singleWord);

          const addEvent: SpeechEvent = {
            id: generateId(),
            timestamp: Date.now(),
            type: 'ADD_ITEM',
            item: meta.normalizedName,
            normalizedName: meta.normalizedName,
            originalPhrase: singleWord,
            hindiPhrase: meta.hindiPhrase,
            quantity: qtyRes.quantity,
            unit: qtyRes.unit !== 'item' ? qtyRes.unit : meta.unit,
            category: meta.category,
            aisle: meta.aisle,
            estimatedPrice: meta.estimatedPrice,
            confidence: isInterim ? 0.65 : 0.9,
            provisional: isInterim,
            sourceUtterance: trimmed,
          };

          events.push(addEvent);
          lastAddedEventIndex = events.length - 1;
          i = itemStartTokenIndex + 1;
        } else {
          // It's a non-grocery random word (e.g. "me", "is", "what") - IGNORE IT!
          i = itemStartTokenIndex + 1;
        }
      }
    }
  }

  // Generate disambiguation options if single ambiguous fruit/item (e.g. "apples" or "milk")
  let disambiguation: DisambiguationOption[] | undefined;
  if (!isInterim && events.length === 1 && events[0].item.toLowerCase().includes('apple')) {
    disambiguation = [
      { item: 'Shimla Royal Apples', category: 'Produce', price: 160, unit: 'kg', reason: 'Himachal harvest • Crisp & sweet' },
      { item: 'Kashmir Golden Delicious', category: 'Produce', price: 140, unit: 'kg', reason: 'Juicy & aromatic' },
      { item: 'Green Granny Smith', category: 'Produce', price: 180, unit: 'kg', reason: 'Tart & tangy' },
    ];
  } else if (!isInterim && events.length === 1 && events[0].item.toLowerCase().includes('milk')) {
    disambiguation = [
      { item: 'Amul Taaza Toned Milk', category: 'Dairy & Eggs', price: 54, unit: 'L', reason: 'Daily toned fresh milk' },
      { item: 'Amul Gold Full Cream Milk', category: 'Dairy & Eggs', price: 66, unit: 'L', reason: 'Rich & thick milk for chai' },
      { item: 'Amul Cow Fresh Milk', category: 'Dairy & Eggs', price: 56, unit: 'L', reason: 'Easy to digest cow milk' },
    ];
  }

  return {
    events,
    rawTranscript,
    isInterim,
    isSelfCorrection,
    isCodeSwitched,
    detectedHindiWords,
    disambiguation,
    feedbackMessage: events.length > 0 ? `Captured ${events.length} grocery item${events.length > 1 ? 's' : ''}` : undefined,
  };
}

// Fast Voice Search & Price Filter Parser (supports INR "under 50 rs", "100 rupaye se kam")
export function parseVoiceSearchQuery(query: string): {
  searchTerm: string;
  maxPrice?: number;
  category?: GroceryCategory;
  tags?: string[];
  inSeasonOnly?: boolean;
} {
  const clean = query.trim().toLowerCase();
  let maxPrice: number | undefined;
  let inSeasonOnly = false;
  const tags: string[] = [];

  // Check price filter: "under 50", "under ₹100", "less than 100 rupees", "100 rs se kam", "50 rupaye se kam"
  const priceMatch = clean.match(/(?:under|below|less than|₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)(?:\s*(?:rs|rupees?|rupaye|₹))?/i) ||
                     clean.match(/(\d+(?:\.\d+)?)\s*(?:rs|rupees?|rupaye|₹)?\s*(?:se kam|ke andar|tak)/i);
  if (priceMatch) {
    maxPrice = parseFloat(priceMatch[1]);
  }

  // Check tags
  if (clean.includes('fresh') || clean.includes('organic')) tags.push('fresh');
  if (clean.includes('in season') || clean.includes('seasonal') || clean.includes('mausam')) {
    inSeasonOnly = true;
  }

  // Clean the search term
  let searchTerm = clean
    .replace(/(?:find|search|show me|look for|dhoondo|chahiye|dikhao)\s+/i, '')
    .replace(/(?:under|below|less than|₹|rs\.?|inr)\s*\d+(?:\.\d+)?(?:\s*(?:rs|rupees?|rupaye|₹))?/i, '')
    .replace(/\d+\s*(?:rs|rupees?|rupaye|₹)?\s*(?:se kam|ke andar|tak)/i, '')
    .replace(/(?:in season|seasonal|mausam)/gi, '')
    .trim();

  return {
    searchTerm,
    maxPrice,
    tags: tags.length > 0 ? tags : undefined,
    inSeasonOnly: inSeasonOnly || undefined,
  };
}
