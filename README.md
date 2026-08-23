# ⚡ Blurt — Event-Sourced Voice Shopping Assistant

> **Thesis**: Most voice list apps are click apps with a microphone; **Blurt** treats speech as an append-only event stream, which is what makes self-correction, in-sentence Hinglish code-switching, and instantaneous undo/redo fall out for free.

---

## 📝 200-Word Approach Write-Up (For Submission)

> Most voice list apps treat speech as one-off commands mutating a mutable database. When users ramble or self-correct (*"two loaves of bread — actually make that one — and dahi bhi le lena"*), traditional command parsers break.
> 
> **Blurt** models spoken audio as an append-only event log where the shopping list is a pure materialized view. Utterances are parsed into granular events (`ADD_ITEM`, `AMEND_QTY`, `SUBSTITUTE_ITEM`), making self-correction and time-travel undo mathematically trivial rather than edge cases.
> 
> To solve real-world voice UX, Blurt introduces four key differentiators:
> 1. **Continuous Multi-Item & In-Sentence Hinglish**: Parses unpunctuated continuous sentences (*"humko chahiye doodh dahi bread ande tamatar pyaaz aloo adrak lahsun"*), extracting every item and normalizing Hindi terms while preserving authentic phrasing.
> 2. **Provisional Live State & Collapsible UI**: Dashed live borders stream during speech; a customizable, collapsible dock gives users full control over screen space.
> 3. **Explainable Intelligence & Indian Market Pricing**: Full ₹ INR catalog with transparent repurchase cycle math (*"Bought every ~3 days • Last added 5 days ago (2d overdue)"*).
> 4. **Two Contrasting UX Modes**: Dense categorized *Kitchen Mode* vs. 40px+ arm's-length, aisle-sorted, hands-free voice loop (*"got it"* / *"skip"*) for *Store Mode*.
> 
> Powered by a deterministic fast-path state machine and a 200+ item local catalog, Blurt runs with sub-5ms latency and zero API dependencies.

---

## 🌟 Key Features & Improvements

### 1. Continuous Multi-Item Sentence Recognition
Users can speak their entire grocery list in one long uninterrupted sentence without needing to pause or insert commas:
> *"humko chahiye doodh dahi bread ande tamatar pyaaz aloo adrak lahsun"*

Blurt extracts all 9 items in a single pass, categorizing each into their respective supermarket aisles.

### 2. Extendable & Collapsible Voice Dock
- **Compact Bar (Default)**: Takes up only a minimal floating pill (~50px height) so the shopping list has maximum screen space.
- **Expandable Tray**: Click the **✨** or **Collapse** toggle to reveal the **"Try Saying"** demo pills, detailed text fallback, and voice tips.

### 3. Full INR (₹) Currency & Indian Grocery Catalog
- Real Indian market prices and staple items (Amul Taaza Milk ₹66/L, Mother Dairy Dahi ₹40, Paneer ₹110, Harvest Gold Bread ₹45, Tata Salt ₹28, Aashirvaad Atta ₹215, Everest Masale, Maggi, etc.).
- Voice price filter supports queries like *"Find snacks under ₹50"* and *"100 rupaye se kam"*.

---

## 🚀 Getting Started

```bash
cd blurt
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Run Automated Parser Tests
```bash
npx tsx src/parser/__tests__/parserTest.ts
```
*(22/22 tests passing!)*
