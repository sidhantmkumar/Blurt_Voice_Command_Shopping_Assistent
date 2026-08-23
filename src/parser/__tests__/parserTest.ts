import { parseUtterance, parseVoiceSearchQuery } from '../eventParser';
import { computeMaterializedList } from '../../store/eventStore';
import { calculateItemTotal } from '../../utils/priceUtils';

console.log('🧪 RUNNING COMPREHENSIVE PARSER TESTS FOR BLURT (INR + MULTI-ITEM + METRIC PRICING)...\n');

let passed = 0;
let total = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  total++;
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`❌ FAIL: ${testName}`);
    if (detail) console.error(`   Detail: ${detail}`);
  }
}

// TEST 1: The Ultimate Blurt (Multi-intent + Self-correction + Hinglish)
{
  const input = "okay we need milk, eggs, two loaves of bread — actually make that one — some bananas, and dahi bhi le lena";
  const res = parseUtterance(input);
  
  assert(res.events.length === 6, 'Ultimate Blurt event count should be 6 (5 adds + 1 amend)', `Got ${res.events.length}`);
  assert(res.isSelfCorrection === true, 'Ultimate Blurt should flag self-correction');
  assert(res.isCodeSwitched === true, 'Ultimate Blurt should detect Hinglish');

  const list = computeMaterializedList(res.events);
  const breadItem = list.find(i => i.name.toLowerCase().includes('bread'));
  assert(breadItem !== undefined && breadItem.quantity === 1, 'Bread quantity should be materialized as 1 (self-corrected from 2)');
  
  const dahiItem = list.find(i => i.name.toLowerCase().includes('dahi') || i.name.toLowerCase().includes('curd'));
  assert(dahiItem !== undefined, 'Dahi/Curd should be present in materialized list');
}

// TEST 2: Continuous 9-Item Blurt without punctuation (All grocery in one sentence!)
{
  const input = "humko chahiye doodh dahi bread ande tamatar pyaaz aloo adrak lahsun";
  const res = parseUtterance(input);
  
  assert(res.events.length === 9, 'Continuous 9-item blurt should extract all 9 items', `Got ${res.events.length} events: ${res.events.map(e => e.item).join(', ')}`);
  
  const list = computeMaterializedList(res.events);
  assert(list.some(i => i.name.toLowerCase().includes('milk') || i.hindiTerm === 'doodh'), 'Found doodh/milk');
  assert(list.some(i => i.name.toLowerCase().includes('dahi') || i.hindiTerm === 'dahi'), 'Found dahi');
  assert(list.some(i => i.name.toLowerCase().includes('bread')), 'Found bread');
  assert(list.some(i => i.name.toLowerCase().includes('egg') || i.hindiTerm === 'ande'), 'Found ande/eggs');
  assert(list.some(i => i.name.toLowerCase().includes('tomato') || i.hindiTerm === 'tamatar'), 'Found tamatar/tomatoes');
  assert(list.some(i => i.name.toLowerCase().includes('onion') || i.hindiTerm === 'pyaaz'), 'Found pyaaz/onions');
  assert(list.some(i => i.name.toLowerCase().includes('potato') || i.hindiTerm === 'aloo'), 'Found aloo/potatoes');
  assert(list.some(i => i.name.toLowerCase().includes('ginger') || i.hindiTerm === 'adrak'), 'Found adrak/ginger');
  assert(list.some(i => i.name.toLowerCase().includes('garlic') || i.hindiTerm === 'lahsun'), 'Found lahsun/garlic');
}

// TEST 3: Reject Non-Grocery Stop Words (e.g. "what is me", conversational filler)
{
  const input1 = "what is me";
  const res1 = parseUtterance(input1);
  assert(res1.events.length === 0, 'Pure stop words "what is me" should yield 0 events', `Got ${res1.events.length}`);

  const input2 = "add milk and what is this";
  const res2 = parseUtterance(input2);
  assert(res2.events.length === 1 && res2.events[0].item.toLowerCase().includes('milk'), 'Ignores stop words "what is this" and only picks "milk"');
  assert(!res2.events.some(e => ['what', 'is', 'this', 'me'].includes(e.item.toLowerCase())), 'No stop words in extracted items');
}

// TEST 4: Hindi Numbers and Metric Units with INR
{
  const input = "do litre doodh and 500g paneer add karo";
  const res = parseUtterance(input);
  
  assert(res.events.length === 2, 'Hindi Numbers event count should be 2');
  const milkEvent = res.events.find(e => e.item.toLowerCase().includes('milk'));
  assert(milkEvent !== undefined && milkEvent.quantity === 2 && milkEvent.unit === 'L', 'Milk should be 2 L');
  assert(milkEvent !== undefined && milkEvent.estimatedPrice === 66, 'Milk estimated price should be ₹66');
  
  const paneerEvent = res.events.find(e => e.item.toLowerCase().includes('paneer'));
  assert(paneerEvent !== undefined && paneerEvent.quantity === 500 && paneerEvent.unit === 'g', 'Paneer should be 500 g');
}

// TEST 5: Voice-Activated Price Range Search with INR
{
  const input = "Find fresh snacks under ₹50";
  const searchParsed = parseVoiceSearchQuery(input);
  
  assert(Boolean(searchParsed.searchTerm.includes('snack') || searchParsed.tags?.includes('fresh')), 'Search query extracted');
  assert(searchParsed.maxPrice === 50, 'Max price parsed as ₹50');
}

// TEST 6: Hindi "100 rupaye se kam" price filter
{
  const input = "biscuits 100 rupaye se kam dikhao";
  const searchParsed = parseVoiceSearchQuery(input);
  assert(searchParsed.maxPrice === 100, 'Parsed "100 rupaye se kam" as max price ₹100');
}

// TEST 7: Metric Gram Pricing Calculation (e.g. 250g paneer)
{
  const paneer250gPrice = calculateItemTotal(110, 250, 'g');
  assert(paneer250gPrice === 110, '250g paneer should cost ₹110, not ₹27,500', `Got ₹${paneer250gPrice}`);
  const paneer500gPrice = calculateItemTotal(110, 500, 'g');
  assert(paneer500gPrice === 220, '500g paneer should cost ₹220', `Got ₹${paneer500gPrice}`);
}

console.log(`\n🎉 TEST RESULTS: ${passed}/${total} assertions passed successfully!`);
