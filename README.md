# ⚡ Blurt — Voice Command Shopping Assistant with Smart Suggestions

> **Live Application URL**: [https://blurt-voice-command-shopping-assist.vercel.app/](https://blurt-voice-command-shopping-assist.vercel.app/)  
> **Repository**: [Blurt_Voice_Command_Shopping_Assistent](https://github.com/YOUR_GITHUB_USERNAME/Blurt_Voice_Command_Shopping_Assistent)  
> **Flagship Tagline**: *From Thought To List Instantly*

---

## 📝 Approach & Technical Write-Up (200 Words Max)

Most voice shopping list apps treat speech as rigid one-off commands mutating a mutable database. When users ramble, code-switch, or self-correct (*"two loaves of bread — actually make that one — and dahi bhi le lena"*), traditional parsers fail.

**Blurt** models spoken audio as an append-only event stream where the shopping list is a pure materialized view projection. Utterances are parsed into granular events (`ADD_ITEM`, `AMEND_QTY`, `SUBSTITUTE_ITEM`, `REMOVE_ITEM`), making self-correction and time-travel undo mathematically robust rather than edge cases.

To deliver on real-world voice UX, Blurt introduces four core differentiators:
1. **Continuous Multi-Item & In-Sentence Hinglish**: Parses long unpunctuated sentences (*"humko chahiye doodh dahi bread ande tamatar pyaaz aloo adrak lahsun"*), extracting all items and normalizing Hindi terms while preserving authentic phrasing on cards.
2. **Provisional Live State & Collapsible UI**: Dashed live borders stream during speech; a customizable, collapsible dock gives users full control over screen space.
3. **Explainable Intelligence & Indian Market Pricing**: Full ₹ INR catalog with transparent repurchase cycle math (*"Bought every ~3 days • Last added 5 days ago (2d overdue)"*).
4. **Two Contrasting UX Modes**: Dense *Kitchen Mode* for management vs. 40px+ arm's-length, aisle-sorted, hands-free voice loop (*"got it"* / *"skip"*) for *Store Mode*.

Powered by a sub-5ms deterministic state machine and a 200+ item local catalog, Blurt runs with zero API dependencies.

---

## 📋 PDF Requirements Compliance Matrix

| PDF Requirement | How Blurt Solves It | Technical Implementation |
| :--- | :--- | :--- |
| **1. Voice Input Recognition & NLP** | Understands varied colloquial speech, continuous multi-item blurts, and conversational rambling. | Multi-token sliding scanner + Web Speech API with interim streaming. |
| **1. Multilingual / Code-Switching** | Handles Hindi/Hinglish mixed inside single sentences (*"do litre doodh and 500g paneer add karo"*). | Built-in Hinglish dictionary + quantity/metric unit normalizer. |
| **2. Product Recommendations** | Predicts when items are running low based on repurchase cycles. | Deterministic purchase cycle model with explicit explanation math on cards. |
| **2. Seasonal Recommendations** | Recommends in-season produce and sales (e.g. Alphonso Mangoes, Fresh Strawberries). | Catalog seasonal tags (`inSeason: true`) with 1-tap add chips. |
| **2. Smart Substitutes** | Offers inline alternatives on the item card (e.g. Oat Milk / Almond Milk for Whole Milk). | Proactive inline substitute chips right on the card that trigger substitution events. |
| **3. Add/Remove/Modify Items** | Voice commands to add, remove, and self-correct quantities in real time. | Append-only event store (`ADD_ITEM`, `REMOVE_ITEM`, `AMEND_QTY`). |
| **3. Automatic Categorization & Aisles** | Automatically categorizes items (Produce, Dairy, Bakery, Pantry, Snacks, etc.) and routes by aisle. | 200+ item supermarket catalog mapped to 7 physical aisles. |
| **3. Quantity Management** | Parses complex units (*"2 loaves"*, *"500g"*, *"do litre"*, *"half kilo"*). | `priceUtils.ts` and token extractor with metric gram normalization. |
| **4. Voice-Activated Search** | Voice search by name, brand, dietary tags (`organic`, `fresh`), and size. | `CatalogSearchModal.tsx` + `parseVoiceSearchQuery()`. |
| **4. Price Range Filtering** | Voice-based price ceiling filters (*"Find snacks under ₹50"*, *"100 rupaye se kam"*). | Dynamic price parser with ₹ INR range sliders and filters. |
| **11. Minimalist Interface & Feedback** | Real-time visual feedback with provisional dashed borders, Web Audio chimes, and toasts. | Framer Motion animations + Web Audio API synthesizer. |
| **11. Mobile / Voice-Only Mode** | Hands-free Store Mode for pushing a trolley: 40px+ type, aisle traversal, voice loop (*"got it"*, *"next"*, *"skip"*). | High-contrast `StoreView.tsx` + Web Speech TTS audio readout. |
| **12. Reliable Hosting** | Deployed on high-performance cloud hosting with zero downtime. | Hosted live on Vercel: [https://blurt-voice-command-shopping-assist.vercel.app/](https://blurt-voice-command-shopping-assist.vercel.app/) |

---

## 🏗️ Architecture: Event Sourcing vs. Traditional CRUD

```mermaid
graph TD
    A["User Spoken Utterance<br/>'2 loaves of bread — actually make that 1 — and dahi'"] --> B["Web Speech Streaming"]
    B --> C["State-Machine Event Parser<br/>• Multi-intent clause splitter<br/>• Hinglish normalizer<br/>• Non-grocery stop word filter"]
    C --> D["Interim Stream<br/>(Provisional dashed items)"]
    C --> E["Append-Only Event Log<br/>[ADD bread x2]<br/>[AMEND bread -> x1]<br/>[ADD dahi x1]"]
    E --> F["Pure Fold Projection State<br/>• Time-Travel Scrubber<br/>• Instant Undo / Redo"]
    F --> G["Kitchen Mode<br/>• Dense categorized view<br/>• Repurchase cycle math<br/>• Inline substitutes"]
    F --> H["Store Mode<br/>• 40px+ arm's-length type<br/>• Aisle-by-aisle route<br/>• Hands-free voice loop"]
```

---

## ⚡ Key Highlights & Features

### 1. Multi-Intent & Self-Correction
Users don't speak like SQL commands. When a user says:
> *"we need milk, eggs, two loaves of bread — actually make that one — some bananas, and dahi bhi le lena"*

Blurt emits an immutable append-only event stream:
1. `ADD_ITEM`: Amul Taaza Milk × 1 L
2. `ADD_ITEM`: Fresh Farm White Eggs × 1 dozen
3. `ADD_ITEM`: Harvest Gold Bread × 2 loaves
4. `AMEND_QTY`: Harvest Gold Bread → 1 loaf *(Self-corrected)*
5. `ADD_ITEM`: Robusta Bananas × 1 dozen
6. `ADD_ITEM`: Mother Dairy Dahi × 1 tub *(Hinglish: dahi)*

The list on screen is computed as a pure fold over this log: `State = fold(EventLog)`. Time-travel history scrubbing and undo/redo work automatically.

### 2. In-Sentence Hinglish Code-Switching
Normalizes Hindi grocery terms while keeping the authentic spoken words as a subtitle on the item card:
- *do litre doodh* → **Amul Taaza Milk (2 L)** • Subtitle: *"Spoken: 'do litre doodh'"*
- *250g paneer* → **Fresh Malai Paneer (250 g - ₹110)**
- *pyaaz, tamatar, aloo* → **Nashik Onions, Desi Tomatoes, Agra Potatoes**

### 3. Transparent, Explainable Suggestions
Instead of black-box heuristics, Blurt displays deterministic mathematical justifications:
- **Milk**: *"Bought every ~3 days • Last added 5 days ago (2d overdue)"*
- **Bread**: *"Bought every ~4 days • Last added 5 days ago (1d overdue)"*
- **Mangoes**: *"☀️ Peak Summer Season — Ratnagiri Alphonso (₹450/dozen)"*

### 4. Two Contrasting UX Modes
- **Kitchen Mode**: Dense categorized list, item quantity steppers, catalog search, and inline substitute chips.
- **Store Mode**: 40px+ arm's-length typography for pushing a trolley, Aisle-by-Aisle optimized route traversal, hands-free voice loop (*"Got it"* → dings, marks bought, auto-advances; *"Skip"*; *"Next"*), and optional TTS voice readout.

### 5. Resizable & Collapsible Voice Dock
- **Compact Bar (Default)**: Takes up only a minimal floating pill (~50px) to maximize screen space for the shopping list.
- **Expandable Tray**: Click **✨** to reveal the 3 one-tap demo pills, detailed text fallback, and voice tips.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Lucide Icons + Framer Motion
- **Audio & Speech**: Web Speech API (SpeechRecognition & SpeechSynthesis) + Web Audio API (procedural synthesis for zero-latency chimes)
- **Visuals**: Canvas-Confetti (Store Mode celebration burst)
- **State Management**: Pure Event-Sourced Reducer with LocalStorage persistence

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
```bash
# 1. Clone the repository
git clone https://github.com/YOUR_GITHUB_USERNAME/Blurt_Voice_Command_Shopping_Assistent.git

# 2. Navigate to project directory
cd Blurt_Voice_Command_Shopping_Assistent

# 3. Install dependencies
npm install

# 4. Start development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Run Automated Parser Tests
```bash
npx tsx src/parser/__tests__/parserTest.ts
```
*(27/27 assertions verified!)*

### Production Build
```bash
npm run build
```

---

## 🎯 Quick 90-Second Reviewer Walkthrough

1. **Test Multi-Intent + Self-Correction**:
   - Tap the demo pill: *"two loaves of bread — actually make that one — and dahi bhi le lena"*.
   - Notice Bread quantity self-corrects from 2 to 1, and Dahi is categorized under Dairy & Eggs.
2. **Inspect the Event Stream**:
   - Click **Events** in the header to open the Time-Travel drawer.
   - Drag the scrubber slider backward to observe the list materialize event-by-event.
3. **Switch to Store Mode**:
   - Click **Store** in the top navigation.
   - Observe the 40px+ typography and aisle-by-aisle traversal order.
   - Say or click *"Got it"* to experience the audio chime and hands-free auto-advance.
4. **Try Voice Search & Price Filter**:
   - Tap *"Find fresh snacks under ₹50"* or click **Search Catalog** to filter 200+ Indian groceries.

