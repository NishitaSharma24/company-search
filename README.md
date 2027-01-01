# Company Search

A fast, zero-backend client-side web application for searching **600 Indian companies** by Corporate Identification Number (CIN), current name, or former name. Built for CAs, lawyers, and business owners who may not know a company's exact registered name.

**Live Demo:** [https://company-search-rho.vercel.app](https://company-search-rho.vercel.app)

---

## Features

- **Exact & Partial CIN Search:** Instant match on full CIN (ranked #1) or partial fragments (4+ characters, e.g., `100137` or `RJ1988`).
- **Current & Former Name Lookup:** Searches both `name` and `old_name` (90 companies in the dataset have previous names) and displays a clear `Formerly:` label on results.
- **Fuzzy Matching & Typo Tolerance:** Handles misspellings such as `Blupeek` → `Bluepeak` and `Sahyadria` → `Sahyadriya` using Fuse.js.
- **Legal Suffix Normalization:** Treats `Pvt Ltd`, `Pvt. Ltd.`, and `Private Limited` equivalently during exact matching while stripping generic terms (`private`, `limited`, `india`) from fuzzy searches to prevent false matches.
- **Near-Twin Disambiguation:** With 176 duplicate company names across the dataset, results display **State**, **Status**, **Incorporated Date**, and **Paid-up Capital** directly on each card, with one-click **Copy CIN**. Tied matches prioritize **Active** companies, then newer incorporation dates, then higher paid-up capital.
- **Edge-Case Handling:**
  - *Empty query:* Displays an overview with clickable example chips and full filterable list.
  - *Very long queries (>80 chars):* Automatically extracts a CIN if present, or filters out filler words and matches against known brand/sector tokens from the dataset.
  - *No matches:* Shows `"Did you mean?"` relaxed fuzzy suggestions and detects when active State/Status filters are hiding valid results.
- **Quick Filters:** Filter results instantly by **State** (10 states) and **Status** (`Active`, `Amalgamated`, `Strike Off`, `Under Liquidation`).
- **Modern Dark UI:** Styled with a Warm Charcoal & Amber Gold palette for comfortable, high-contrast reading.

---

## Tech Stack

- **Frontend:** React + Vite
- **Styling:** Tailwind CSS (`@tailwindcss/vite`)
- **Search:** Fuse.js
- **Data:** Static JSON (`src/data/companies.json`) converted from `companies.csv`
- **Deployment:** Vercel

---

## Key Search & Ranking Fixes

During browser testing, two ranking bugs were identified and fixed in `src/utils/search.js`:

1. **Generic Suffix Dilution (`Bluepeak Pvt Ltd`):** Expanding `Pvt Ltd` to `private limited` inside fuzzy matching caused 500+ unrelated `Private Limited` companies to match.  
   *Fix:* Kept the full normalized name for **exact matching**, but introduced `stripGenericWords()` to remove `private`, `limited`, and `india` from the fuzzy index and query. Tightened near-tie score tolerance from `0.08` to `0.03`.
2. **Long Queries Without a CIN:** Pasting a full sentence (e.g., *"I need to verify the status and incorporation date of Everline Foods Private Limited which may have changed its name earlier"*) previously returned no results because the first four non-stop words were generic verbs.  
   *Fix:* Added a vocabulary check against core brand/sector tokens from the dataset and expanded stop-word filtering so meaningful terms (`everline foods`) are extracted automatically.

---

## Dataset Overview (`companies.csv`)

- **Total rows:** 600 unique CINs
- **Companies with `old_name`:** 90 (15.0%)
- **Exact duplicate `name` values:** 176
- **States:** 10 (Uttar Pradesh, Delhi, Gujarat, Rajasthan, Karnataka, Maharashtra, West Bengal, Tamil Nadu, Kerala, Telangana)
- **Statuses:** Active (339), Amalgamated (91), Strike Off (85), Under Liquidation (85)
- **Incorporation range:** Jan 1985 – Dec 2024
- **Paid-up capital:** ₹2.00 L – ₹4.99 Cr

---

## Project Structure

```text
company-search/
├── scripts/
│   └── convertCsv.js        # Converts companies.csv -> src/data/companies.json
├── src/
│   ├── components/
│   │   ├── CompanyCard.jsx  # Result card with status badge & Copy CIN
│   │   ├── NoResults.jsx    # "Did you mean?" & hidden-by-filters state
│   │   └── SearchBar.jsx    # Search input with focus glow & example chips
│   ├── data/
│   │   └── companies.json   # Generated dataset (600 companies)
│   ├── utils/
│   │   └── search.js        # Normalization, Fuse.js & ranking engine
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── companies.csv
└── vite.config.js


Run Locally
Bash
# 1. Install dependencies
npm install

# 2. (Optional) Regenerate JSON from CSV
node scripts/convertCsv.js

# 3. Start development server
npm run dev

# 4. Build for production
npm run build
Test Queries to Try
U26441RJ1988PLC100137 — Exact CIN match

100137 — Partial CIN match

Bluepeak Pvt Ltd — Suffix normalization + near-twin sorting

Blupeek / Sahyadria — Fuzzy typo tolerance

Everline Foods — Former name (old_name) match

I need to verify the status and incorporation date of Everline Foods Private Limited which may have changed its name earlier — Long query extraction