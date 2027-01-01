# finalproject

**Source:** [https://gemini.google.com/share/035933b820ec5125f94ec4a52887abc8?skid=e0542fa6-cd3a-41d4-9996-d6edbe56eec6](https://gemini.google.com/share/035933b820ec5125f94ec4a52887abc8?skid=e0542fa6-cd3a-41d4-9996-d6edbe56eec6)
**Created:** Published on 1 January 2027 at 15:35

---


## User
companiesUploaded file not shown
I’m creating a client side app for searching companies (see attached companies.csv). There are 600 Indian companies in the file and there are 7 columns (company_number, name, old_name, state, incorporated, status and paid_up_capital_inr). This is aimed at CAs, lawyers and business owners who do not know what the exact name of the company is.
Can you please take a quick look at the csv file and let me know some things? E.g. How many companies have an old_name? What are the commonalities in the names? Are there any near twins? What are the states and statuses?
What would be a good simple, quick tech stack that I could use (zero backend) and which is easy to deploy onto something like github pages, vercel, netlify?
I want to think about how I do a fuzzy search and rank results:
1. Company number (CIN), name and old_name (exact and partial)
2. Spelling mistakes (e.g. Blupeek, Sahyadria), Pvt Ltd versus Private Limited
3. How do I handle near twins (e.g. bluepeak)?
4. Empty or very long searches
5. No match - give user some useful info
Please keep the above simple and practical so we can implement it step by step.


## Gemini
Here is a breakdown of `companies.csv`, a simple zero-backend tech stack, and a practical search/ranking strategy you can build step by step.

#### 1. What’s Inside `companies.csv`
The file is clean with **600 unique CINs** (`company_number`) and no missing values except in `old_name`.
- **Old Names (`old_name`):** **90 companies (15.0%)** have a previous name, and **510 (85.0%)** do not.
- **Incorporated Dates:** Range from **January 5, 1985** to **December 17, 2024**.
- **Paid-up Capital (INR):** Ranges from **₹2,00,000** to **₹4,99,00,000** (median ₹2.33 Cr, mean ₹2.38 Cr).
- **States (10 total):** Uttar Pradesh (70), Delhi (70), Gujarat (67), Rajasthan (65), Karnataka (62), Maharashtra (60), West Bengal (57), Tamil Nadu (52), Kerala (52), Telangana (45).
- **Statuses (4 total):** Active (339), Amalgamated (91), Strike Off (85), Under Liquidation (85).
- **Name Commonalities:**
  - Every single company follows the pattern `[Brand] [Sector] (India) (Private Limited | Limited)`.
  - **Suffixes:** 506 end in `Private Limited`, 94 end in `Limited`. None use `Pvt Ltd` in `name` (though some `old_name` entries do, e.g., `Everline Foods Pvt Ltd`).
  - **"India" in name:** 211 companies (35.2%) include the word `India`.
  - **Top Brands (first word):** Vasundhra (31), Yashodeep (30), Orchidale (29), Devgiri (29), Parvatiya (28), Indrayani (28), Harbourly (27), Kaveriya (27), Manthan (27), Udayan (27), Quillon (26), Bluepeak (24), Tarangini (23), Everline (23), Girnar (22).
  - **Sectors (second word):** Chemicals (65), Steels (61), Textiles (60), Agro (54), Healthcare (53), Trading (48), Packaging (48), Electricals (48), Infra (47), Foods (41), Software (38), Logistics (37).
- **Exact Duplicates & Near Twins:**
  - There are **176 exact duplicate `name` values** across the 600 rows (each with a different CIN, state, date, or status).
  - For example, `Bluepeak` appears **24 times** (including two `Bluepeak Electricals Private Limited` entries in Delhi and Rajasthan), and `Sahyadriya` appears **22 times** (including two `Sahyadriya Healthcare Private Limited` entries in Rajasthan—one Amalgamated in 2009 and one Under Liquidation in 1998).

#### 2. Recommended Zero-Backend Tech Stack
For 600 rows, you don't need a database or server—everything fits in a ~100 KB static JSON file that loads instantly in the browser.
- **Framework:** **React + Vite** (or plain HTML/CSS/JS if you want it even lighter, though React + Vite makes state/filtering cleaner).
- **Styling:** **Tailwind CSS** (fast to build clean, scannable cards and filter chips).
- **Data:** Convert `companies.csv` to `companies.json` once (at build time or with a small Python/Node script) and import it directly.
- **Search Library:** **Fuse.js** (~4 KB gzipped) — handles fuzzy matching, weighted fields, and typo tolerance out of the box with zero backend.
- **Deployment:** **Vercel** or **Netlify** (drag-and-drop or connect GitHub repo, live in 2 minutes). **GitHub Pages** also works cleanly with Vite by setting `base` in `vite.config.js`.

#### 3. Practical Fuzzy Search & Ranking Strategy

##### Step 1: Normalize Before Indexing & Searching
Create a small helper function `normalize(text)` that runs on both the dataset (once at load) and the user's query:
1. Lowercase and trim extra spaces.
2. Expand/standardize legal suffixes so `Pvt Ltd`, `Pvt. Ltd.`, `Pvt`, and `Private Limited` all become `private limited` (and `Ltd` → `limited`).
3. Remove punctuation (dots, commas, hyphens) so `U63241-UP` still matches `U63241UP`.

##### Step 2: Weighted Field Matching & Ranking Order
Instead of a single score, run a clear priority cascade (or weighted Fuse.js config) so CAs/lawyers always see the exact thing they expect at the top:
1. **Exact CIN match** (`company_number`) → Always rank #1.
2. **Exact `name` match** (normalized) → Rank next.
3. **Exact `old_name` match** (normalized) → Show right after exact `name`, with a visible badge like `Formerly: Everline Foods Pvt Ltd`.
4. **Partial CIN match** (e.g., user types `100137` or `RJ1988`) → Great for lawyers checking fragments of a CIN.
5. **Fuzzy match via Fuse.js** with weights:
  - `company_number`: `0.35`
  - `name`: `0.40`
  - `old_name`: `0.25`
  - Set `threshold: 0.35` to `0.4` (catches typos like `Blupeek` → `Bluepeak` and `Sahyadria` → `Sahyadriya` without pulling in unrelated garbage).

##### Step 3: Handling Near Twins (e.g., `bluepeak` or 20+ matches)
Because 176 names are exact duplicates and brands repeat 20–30 times:
- **Show disambiguators right on the result card:** Always display **State**, **Status** (color-coded pill: Active = green, Amalgamated = amber, Strike Off / Under Liquidation = red), **Incorporated Year**, and **CIN** directly under the company name.
- **Smart tie-breaking:** When scores are tied (like multiple `Bluepeak` companies), sort **`Active` first**, then by **newest `incorporated` date** (or highest `paid_up_capital_inr`).
- **Quick filter pills:** Add simple dropdowns/chips for **State** and **Status** so if someone gets 24 `Bluepeak` results, one click narrows it to `Rajasthan` + `Active`.

##### Step 4: Empty or Very Long Searches
- **Empty query:** Don't show a blank screen. Display a quick overview (e.g., `"Showing 600 companies — 339 Active, 90 with former names"`) plus 3–4 clickable example chips (`Bluepeak`, `Everline Foods`, `U26441RJ1988PLC100137`, `Sahyadria`).
- **Very long query** (e.g., > 80 characters, like someone pasting a full legal sentence or address): Cap/truncate safely or run a fallback token check (extract any CIN-like pattern with regex `[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}`, or take the first 3–4 meaningful words) and show a gentle note: *"Showing matches for the key terms in your search."*

##### Step 5: No Match Fallback
When zero results pass the fuzzy threshold, never leave a dead-end `"0 results"`:
1. Relax the threshold slightly (`threshold: 0.6`) and show up to 3 **"Did you mean...?"** suggestions.
2. Check if active filters (like a State or Status pill) are hiding matches—if so, show a one-click button: *"Found 4 matches in other states. Clear filters?"*
3. Offer a quick tip tailored to this dataset: *"Try searching by brand name (e.g., Bluepeak), sector (e.g., Chemicals), previous name, or the last 6 digits of the CIN."*
If you'd like, I can generate `companies.json` from your CSV or scaffold the React + Vite + Fuse.js starter files next.


## User
That breakdown was really helpful.
Let’s use React, Vite, Tailwind CSS, and Fuse.js. These are fast and simple and can be deployed easily on Vercel, Netlify, or even GitHub pages.
How do we want to break down the project into steps? What would be the best way to go about setting up the project, converting companies.csv to json, building out the search functionality, then moving onto the UI? Let’s start with Step 1.


## Gemini
Here is a clean 5-step roadmap to build the app from scratch without overcomplicating it:
1. **Project Setup** — Scaffold React + Vite, install Tailwind CSS and Fuse.js, and organize folders.
2. **Data Conversion (`companies.csv` → `companies.json`)** — Convert the CSV into a clean JSON file with pre-normalized helper fields so searches are instant.
3. **Search & Ranking Engine (`src/utils/search.js`)** — Implement the normalization, exact/partial CIN checks, Fuse.js fuzzy matching, near-twin tie-breaking, and empty/long/no-match edge cases.
4. **UI Components** — Build the search bar, quick-example chips, State/Status filter pills, scannable result cards (with color-coded status badges and `Formerly:` tags), and the "Did you mean...?" empty state.
5. **Polish & Deploy** — Test on edge cases (`Blupeek`, `Sahyadria`, `Pvt Ltd`, pasted sentences, `bluepeak` twins), then push to GitHub and deploy to Vercel, Netlify, or GitHub Pages.

###### Step 1: Project Setup
Run these commands in your terminal:
Bash
```

#### 1. Create the Vite + React project
npm create vite@latest company-search -- --template react
cd company-search

#### 2. Install Fuse.js and Tailwind CSS (with Vite plugin)
npm install fuse.js
npm install -D tailwindcss @tailwindcss/vite
```
Update `vite.config.js` to include the Tailwind plugin (and a clean `base` setting if you later choose GitHub Pages):
JavaScript
```
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```
Replace the contents of `src/index.css` with:
CSS
```
@import "tailwindcss";
```
Set up a simple folder structure inside the project:
Directory tree
```
company-search/
├── scripts/
│   └── convertCsv.js        # Step 2: converts companies.csv → src/data/companies.json
├── src/
│   ├── data/
│   │   └── companies.json   # Generated data file
│   ├── utils/
│   │   └── search.js        # Step 3: normalization, Fuse.js & ranking logic
│   ├── components/          # Step 4: SearchBar, Filters, CompanyCard, etc.
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── companies.csv            # Place your CSV in the root temporarily
└── package.json
```
Quick sanity check: run `npm run dev` to confirm the Vite server starts without errors.
Once that's up and running, let me know and we'll move to **Step 2** (converting `companies.csv` to `companies.json`).


## User
![Uploaded image preview](https://lh3.googleusercontent.com/gg/AATV_T7OFSKqxEynF_EvVh7AYs3K8naWuCieh8EDDVfHSFvrkMYzO-yTye6HeNW-nMl0RwSIZuXkabqAXSDYL2nNNQy4g7EiDcOLof0e0YSU6HZ9NPH72eZpZsKuKVeGSVvlE5u83ccGNRDq29pYR2y2S1lLYhnZTIrI8gEayL-m1NqB0vq8_dCP)
I have completed step 1, I have created the folders, updated the files and put the companies.csv file into the root folder. I have attached a pic of my VS code setup can you just do a quick check to see if its ok?
If it is then lets move onto step 2, please make sure that the empty old_name is handled correctly and that the paid_up_capital_inr stays as a number. Which command do I use to generate all 600 rows?


## Gemini
Your VS Code setup looks spot-on!<sup></sup>   image_552ada.png
- Folder structure is exact: `scripts/`, `src/components/`, `src/data/`, and `src/utils/` are all in place, and `companies.csv` is in the project root<sup></sup>.
- `vite.config.js` correctly imports and registers both `react()` and `tailwindcss()`<sup></sup>.
image_552ada.png

#### Step 2: Convert `companies.csv` to `src/data/companies.json`
Create a new file at `scripts/convertCsv.js` and paste the script below. It handles:
- **Empty `old_name`** → converts empty/missing values to `null` instead of `""`.
- **`paid_up_capital_inr`** → converts to a proper JavaScript `Number`.
- **Quoted CSV values** → parses safely even if a field ever contains a comma.
- **No extra dependencies** → uses built-in Node.js `fs` and `path`.
JavaScript
```
import fs from 'node:fs'
import path from 'node:path'
const csvPath = path.resolve('companies.csv')
const outPath = path.resolve('src/data/companies.json')
// Simple RFC-4180 CSV line parser (handles quoted fields with commas)
function parseCsvLine(line) {
  const fields = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  fields.push(current.trim())
  return fields
}
const raw = fs.readFileSync(csvPath, 'utf-8').replace(/^\uFEFF/, '')
const lines = raw.split(/\r?\n/).filter((line) => line.trim() !== '')
const headers = parseCsvLine(lines[0])
const companies = lines.slice(1).map((line) => {
  const values = parseCsvLine(line)
  const row = Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
  return {
    company_number: row.company_number,
    name: row.name,
    old_name: row.old_name === '' ? null : row.old_name,
    state: row.state,
    incorporated: row.incorporated,
    status: row.status,
    paid_up_capital_inr: Number(row.paid_up_capital_inr),
  }
})
fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, JSON.stringify(companies, null, 2), 'utf-8')
const withOldName = companies.filter((c) => c.old_name !== null).length
const badNumbers = companies.filter((c) => Number.isNaN(c.paid_up_capital_inr)).length
console.log(`Converted ${companies.length} companies -> ${outPath}`)
console.log(`With old_name: ${withOldName} | Empty old_name (null): ${companies.length - withOldName}`)
console.log(`Invalid paid_up_capital_inr values: ${badNumbers}`)
```

#### Command to Run It
In your VS Code terminal (inside `company-search`), run:
Bash
```
node scripts/convertCsv.js
```
You should see:
Plaintext
```
Converted 600 companies -> .../src/data/companies.json
With old_name: 90 | Empty old_name (null): 510
Invalid paid_up_capital_inr values: 0
```
Once `src/data/companies.json` is generated, let me know and we'll move on to **Step 3** (building the search & ranking engine in `src/utils/search.js`).


## User
![Uploaded image preview](https://lh3.googleusercontent.com/gg/AATV_T6x8CYI8DmARoBnNByuOyEWxGb12gtJZXv7pAp-fYWAZCaOTb5Bn5sdV2mFMT-gGmeHcgFHzrQqIimOCgZqoFRFShri2UR_h6bW04oLL9mG63Qo4uxj1A7rzd2B867eLbny9wJyNYGcQyfKC9a0TMnaly7GXvQPbxf4mCajKvqLZqRHHMp6)


## Gemini
That worked cleanly—600 companies converted, 90 with `old_name`, 510 as `null`, and 0 invalid numbers<sup></sup>.   image_4b48d6.png

#### Step 3: Build the Search & Ranking Engine (`src/utils/search.js`)
Create a new file at `src/utils/search.js` and paste the code below. It handles all 5 cases we planned:
1. **Normalization:** Expands `Pvt` / `Pvt.` → `private`, `Ltd` / `Ltd.` → `limited`, strips punctuation, and collapses extra spaces so `Bluepeak Pvt Ltd` matches `Bluepeak Private Limited`.
2. **Priority Ranking Cascade:**
  - Exact CIN (`company_number`) → always #1
  - Exact normalized `name`
  - Exact normalized `old_name`
  - Partial CIN match (e.g., `100137` or `RJ1988`)
  - Fuse.js fuzzy match (`threshold: 0.35`, weighted toward `name` and `company_number`, then `old_name`) — catches typos like `Blupeek` and `Sahyadria`
3. **Near-twin tie-breaking:** When scores are close/equal (e.g., multiple `Bluepeak` companies), sorts **`Active` first**, then by **newest `incorporated` date**, then by **highest `paid_up_capital_inr`**.
4. **Empty & Very Long Searches:**
  - Empty query returns the full list (sorted cleanly with Active first) so the UI can show an overview.
  - Very long query (> 80 chars) extracts any CIN pattern if present, otherwise uses the first 4 meaningful words, and returns a `note` so the UI can tell the user.
5. **No Match Fallback:** Relaxes Fuse.js threshold to `0.6` to return up to 3 `"Did you mean...?"` suggestions, and also reports `hiddenByFilters` if active State/Status filters are hiding real matches.
JavaScript
```
import Fuse from 'fuse.js'
const CIN_REGEX = /[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/i
const STATUS_PRIORITY = {
  Active: 0,
  Amalgamated: 1,
  'Under Liquidation': 2,
  'Strike Off': 3,
}
const STOP_WORDS = new Set([
  'the', 'and', 'of', 'for', 'in', 'a', 'an', 'is', 'company', 'located', 'near', 'at', 'to',
])
export function normalizeText(text) {
  if (!text) return ''
  return String(text)
    .toLowerCase()
    .replace(/[.,\-_/()]+/g, ' ')
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .replace(/\s+/g, ' ')
    .trim()
}
export function normalizeCin(text) {
  if (!text) return ''
  return String(text).toUpperCase().replace(/[^A-Z0-9]/g, '')
}
function compareNearTwins(a, b) {
  const statusDiff = (STATUS_PRIORITY[a.status] ?? 9) - (STATUS_PRIORITY[b.status] ?? 9)
  if (statusDiff !== 0) return statusDiff
  if (a.incorporated !== b.incorporated) {
    return b.incorporated.localeCompare(a.incorporated)
  }
  return b.paid_up_capital_inr - a.paid_up_capital_inr
}
export function createCompanySearcher(companies) {
  const indexed = companies.map((company) => ({
    ...company,
    _normName: normalizeText(company.name),
    _normOldName: normalizeText(company.old_name),
    _normCin: normalizeCin(company.company_number),
  }))
  const fuseStrict = new Fuse(indexed, {
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.35,
    minMatchCharLength: 2,
    keys: [
      { name: '_normName', weight: 0.45 },
      { name: '_normCin', weight: 0.30 },
      { name: '_normOldName', weight: 0.25 },
    ],
  })
  const fuseRelaxed = new Fuse(indexed, {
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.6,
    minMatchCharLength: 2,
    keys: [
      { name: '_normName', weight: 0.5 },
      { name: '_normOldName', weight: 0.3 },
      { name: '_normCin', weight: 0.2 },
    ],
  })
  function applyFilters(list, { state, status }) {
    return list.filter((item) => {
      if (state && state !== 'All' && item.state !== state) return false
      if (status && status !== 'All' && item.status !== status) return false
      return true
    })
  }
  function runRankedSearch(rawQuery) {
    const query = rawQuery.trim()
    let note = null
    let effectiveQuery = query
    // Handle very long searches (e.g., pasted legal text or full sentence)
    if (query.length > 80) {
      const cinMatch = query.match(CIN_REGEX)
      if (cinMatch) {
        effectiveQuery = cinMatch[0]
        note = `Long search detected — matching CIN "${effectiveQuery}".`
      } else {
        const keywords = normalizeText(query)
          .split(' ')
          .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
          .slice(0, 4)
        effectiveQuery = keywords.join(' ')
        note = `Long search shortened to key terms: "${effectiveQuery}".`
      }
    }
    const normQuery = normalizeText(effectiveQuery)
    const normCinQuery = normalizeCin(effectiveQuery)
    const rankedMap = new Map()
    const addMatch = (company, rankTier, score, matchType) => {
      const existing = rankedMap.get(company.company_number)
      if (!existing || rankTier < existing.rankTier || (rankTier === existing.rankTier && score < existing.score)) {
        rankedMap.set(company.company_number, { company, rankTier, score, matchType })
      }
    }
    for (const c of indexed) {
      // 1. Exact CIN
      if (normCinQuery && c._normCin === normCinQuery) {
        addMatch(c, 1, 0, 'Exact CIN')
      }
      // 2. Exact name
      else if (normQuery && c._normName === normQuery) {
        addMatch(c, 2, 0, 'Exact Name')
      }
      // 3. Exact old_name
      else if (normQuery && c._normOldName && c._normOldName === normQuery) {
        addMatch(c, 3, 0, 'Former Name')
      }
      // 4. Partial CIN (at least 4 chars)
      else if (normCinQuery.length >= 4 && c._normCin.includes(normCinQuery)) {
        addMatch(c, 4, 0.05, 'Partial CIN')
      }
    }
    // 5. Fuzzy matches via Fuse.js
    const fuzzyQuery = normQuery || normCinQuery
    if (fuzzyQuery) {
      const fuzzyHits = fuseStrict.search(fuzzyQuery)
      for (const hit of fuzzyHits) {
        const matchType =
          hit.item._normOldName && hit.item._normOldName.includes(normQuery)
            ? 'Former Name'
            : 'Fuzzy Match'
        addMatch(hit.item, 5, hit.score ?? 0.5, matchType)
      }
    }
    const results = Array.from(rankedMap.values()).sort((a, b) => {
      if (a.rankTier !== b.rankTier) return a.rankTier - b.rankTier
      // Group near-equal fuzzy scores together so near twins sort cleanly
      if (Math.abs(a.score - b.score) > 0.08) return a.score - b.score
      return compareNearTwins(a.company, b.company)
    })
    return { results, note, effectiveQuery }
  }
  return function search(rawQuery, filters = { state: 'All', status: 'All' }) {
    const query = (rawQuery || '').trim()
    // Empty search: return all (filtered & sorted cleanly)
    if (!query) {
      const filtered = applyFilters(indexed, filters)
        .sort(compareNearTwins)
        .map((company) => ({ company, matchType: null }))
      return {
        results: filtered,
        suggestions: [],
        hiddenByFilters: 0,
        note: null,
      }
    }
    const { results: unfiltered, note, effectiveQuery } = runRankedSearch(query)
    const filtered = unfiltered.filter((r) => {
      if (filters.state && filters.state !== 'All' && r.company.state !== filters.state) return false
      if (filters.status && filters.status !== 'All' && r.company.status !== filters.status) return false
      return true
    })
    // No match fallback
    if (filtered.length === 0) {
      const hiddenByFilters = unfiltered.length
      const suggestions = fuseRelaxed
        .search(normalizeText(effectiveQuery))
        .slice(0, 3)
        .map((hit) => hit.item)
      return {
        results: [],
        suggestions,
        hiddenByFilters,
        note,
      }
    }
    return {
      results: filtered,
      suggestions: [],
      hiddenByFilters: 0,
      note,
    }
  }
}
```
Once you save `src/utils/search.js`, let me know and we'll move to **Step 4** (building the clean UI components and wiring up `src/App.jsx`).


## User
![Uploaded image preview](https://lh3.googleusercontent.com/gg/AATV_T7e_yrocMIc9LMH1i-px9e4PhieJEDHz2s68cEFSz-_veM0Jc9ZNASmulxkuw67Vk9aVR-W9H_QEH3jrnr02Ty2Nmst4pUoWdzX8Y5EIyMbi9heVHeOVSTFKMQL0igzYNefe6uoWzjXlKqyNZSfgz67qB0SmDKcGxBi4jDj77z6aYvAYnxc)


## Gemini
`src/utils/search.js` is in place and clean with zero errors or warnings in VS Code<sup></sup>.   image_4b4518.png

#### Step 4: Build the UI Components & Wire Up `src/App.jsx`
To keep things simple and easy to maintain, we'll add three focused components inside `src/components/` and connect them in `src/App.jsx`:
1. `src/components/SearchBar.jsx` — Search input with clear button, plus clickable example chips (`Bluepeak`, `Blupeek`, `Everline Foods`, `Sahyadria`, `U26441RJ1988PLC100137`).
2. `src/components/CompanyCard.jsx` — Scannable card showing the company name, color-coded **Status** badge, **Formerly:** `old_name` badge (when present), **Match Type** pill, **CIN**, **State**, **Incorporated** date, and formatted **Paid-up Capital** (in INR).
3. `src/components/NoResults.jsx` — Handles both the "hidden by filters" case (with a one-click **Clear filters** button) and the **"Did you mean...?"** fuzzy suggestions.

##### 1. `src/components/SearchBar.jsx`
JavaScript
```
const EXAMPLES = [
  'Bluepeak',
  'Blupeek',
  'Everline Foods',
  'Sahyadria',
  'U26441RJ1988PLC100137',
]
export default function SearchBar({ query, onChange }) {
  return (
    <div className="space-y-3">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by company name, former name, CIN, or partial CIN..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pr-20 text-base text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        {query && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2.5 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            Clear
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500">Try:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => onChange(example)}
            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  )
}
```

##### 2. `src/components/CompanyCard.jsx`
JavaScript
```
const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Amalgamated: 'bg-amber-50 text-amber-700 border-amber-200',
  'Under Liquidation': 'bg-rose-50 text-rose-700 border-rose-200',
  'Strike Off': 'bg-slate-100 text-slate-600 border-slate-200',
}
function formatCapital(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—'
  if (amount >= 1e7) return `₹${(amount / 1e7).toFixed(2)} Cr`
  if (amount >= 1e5) return `₹${(amount / 1e5).toFixed(2)} L`
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}
export default function CompanyCard({ company, matchType }) {
  const statusClass = STATUS_STYLES[company.status] || 'bg-slate-100 text-slate-700 border-slate-200'
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-slate-900">{company.name}</h3>
          {company.old_name && (
            <p className="mt-0.5 text-xs text-slate-600">
              <span className="font-medium text-amber-700">Formerly:</span> {company.old_name}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {matchType && (
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
              {matchType}
            </span>
          )}
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass}`}>
            {company.status}
          </span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-4">
        <div>
          <span className="block text-slate-400">CIN</span>
          <span className="font-mono text-slate-800">{company.company_number}</span>
        </div>
        <div>
          <span className="block text-slate-400">State</span>
          <span className="font-medium text-slate-800">{company.state}</span>
        </div>
        <div>
          <span className="block text-slate-400">Incorporated</span>
          <span className="font-medium text-slate-800">{company.incorporated}</span>
        </div>
        <div>
          <span className="block text-slate-400">Paid-up Capital</span>
          <span className="font-medium text-slate-800">{formatCapital(company.paid_up_capital_inr)}</span>
        </div>
      </div>
    </div>
  )
}
```

##### 3. `src/components/NoResults.jsx`
JavaScript
```
export default function NoResults({
  query,
  hiddenByFilters,
  suggestions,
  onClearFilters,
  onSelectSuggestion,
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <h3 className="text-base font-semibold text-slate-900">
        No companies found for &ldquo;{query}&rdquo;
      </h3>
      {hiddenByFilters > 0 ? (
        <div className="mt-3">
          <p className="text-sm text-slate-600">
            Found <span className="font-semibold text-slate-900">{hiddenByFilters}</span> matching{' '}
            {hiddenByFilters === 1 ? 'company' : 'companies'} hidden by your current State/Status filters.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <p className="mt-2 text-sm text-slate-500">
          Try searching by brand name (e.g., Bluepeak), sector (e.g., Chemicals), former name, or the last 6 digits of the CIN.
        </p>
      )}
      {suggestions.length > 0 && (
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Did you mean?</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {suggestions.map((item) => (
              <button
                key={item.company_number}
                type="button"
                onClick={() => onSelectSuggestion(item.name)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

##### 4. Replace `src/App.jsx`
JavaScript
```
import { useMemo, useState } from 'react'
import companies from './data/companies.json'
import { createCompanySearcher } from './utils/search'
import SearchBar from './components/SearchBar'
import CompanyCard from './components/CompanyCard'
import NoResults from './components/NoResults'
const PAGE_SIZE = 30
export default function App() {
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const searchCompanies = useMemo(() => createCompanySearcher(companies), [])
  const states = useMemo(
    () => ['All', ...Array.from(new Set(companies.map((c) => c.state))).sort()],
    [],
  )
  const statuses = useMemo(
    () => ['All', ...Array.from(new Set(companies.map((c) => c.status))).sort()],
    [],
  )
  const activeCount = useMemo(
    () => companies.filter((c) => c.status === 'Active').length,
    [],
  )
  const oldNameCount = useMemo(
    () => companies.filter((c) => c.old_name !== null).length,
    [],
  )
  const { results, suggestions, hiddenByFilters, note } = useMemo(
    () => searchCompanies(query, { state: stateFilter, status: statusFilter }),
    [searchCompanies, query, stateFilter, statusFilter],
  )
  const handleQueryChange = (value) => {
    setQuery(value)
    setVisibleCount(PAGE_SIZE)
  }
  const clearFilters = () => {
    setStateFilter('All')
    setStatusFilter('All')
    setVisibleCount(PAGE_SIZE)
  }
  const shownResults = results.slice(0, visibleCount)
  const hasFilters = stateFilter !== 'All' || statusFilter !== 'All'
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Company Search
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search {companies.length} Indian companies ({activeCount} Active, {oldNameCount} with former names) by CIN, name, or previous name.
          </p>
        </header>
        <div className="space-y-4">
          <SearchBar query={query} onChange={handleQueryChange} />
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              {states.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All States' : s}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Statuses' : st}
                </option>
              ))}
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Reset filters
              </button>
            )}
            <span className="ml-auto text-xs text-slate-500">
              {results.length} {results.length === 1 ? 'company' : 'companies'}
            </span>
          </div>
          {note && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
              {note}
            </div>
          )}
        </div>
        <main className="mt-6 space-y-3">
          {results.length === 0 ? (
            <NoResults
              query={query}
              hiddenByFilters={hiddenByFilters}
              suggestions={suggestions}
              onClearFilters={clearFilters}
              onSelectSuggestion={handleQueryChange}
            />
          ) : (
            <>
              {shownResults.map(({ company, matchType }) => (
                <CompanyCard
                  key={company.company_number}
                  company={company}
                  matchType={matchType}
                />
              ))}
              {results.length > visibleCount && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                  >
                    Show more ({results.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
```
Save those four files and run `npm run dev` to check it in your browser. Once it's working, let me know and we'll move to **Step 5** (edge-case testing & deployment).


## User
I did some testing on a few edge cases in the browser and found 2 real search and ranking bugs in src/utils/search.js
The search for Bluepeak Pvt Ltd comes up with 507 other companies like Lotusfield Packaging India Private Limited and Vasundhra Steels Private Limited. It seems the normalizeText() function expands 'Pvt Ltd' to 'private limited' so Fuse.js is able to match this across most of the data set. The near tie rule of 0.08 means newer companies get ranked higher.
If you paste in a long sentence without a CIN then there are no results. E.g. 'I need to verify the status and incorporation date of Everline Foods Private Limited which may have changed its name earlier' becomes 'need verify status incorporation'.
Could you update src/utils/search.js to do the following:
Remove the generic suffixes 'private', 'limited', 'india' from the fuzzy match so Bluepeak Pvt Ltd will rank the actual Bluepeaks first. Keep the full name for an exact match.
Longer queries >80 chars and no CIN - remove the filler words 'need', 'verify', 'status', 'incorporation', 'date', 'details' or match against the companies in the data set rather than taking the first 4 non-stop words.


## Gemini
Both of those are great catches—and classic real-world search bugs.

#### What changed in `src/utils/search.js`
1. **Separate exact vs. fuzzy normalization:**
  - `normalizeText()` keeps the full normalized string (including `private`, `limited`, `india`) so exact `name` and `old_name` matching still works accurately.
  - A new `stripGenericWords()` helper removes `private`, `limited`, and `india` for the **fuzzy index and fuzzy query**, so `"Bluepeak Pvt Ltd"` fuzzy-searches on `"bluepeak"` instead of matching all 506 `"Private Limited"` companies.
  - Tightened the near-tie tolerance slightly from `0.08` to `0.03` so genuinely stronger matches aren't pushed behind newer companies.
2. **Smarter long-query extraction (> 80 chars, no CIN):**
  - Expanded `STOP_WORDS` with the filler words you spotted (`need`, `verify`, `status`, `incorporation`, `date`, `details`, `which`, `may`, `have`, `changed`, `its`, `earlier`, etc.).
  - Added a **vocabulary check** against the dataset's actual core brand/sector tokens—so pasting *"I need to verify the status and incorporation date of Everline Foods Private Limited which may have changed its name earlier"* immediately pulls out **`everline foods`** even if filler words show up earlier in the sentence.
Replace the contents of `src/utils/search.js` with this updated version:
JavaScript
```
import Fuse from 'fuse.js'
const CIN_REGEX = /[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/i
const STATUS_PRIORITY = {
  Active: 0,
  Amalgamated: 1,
  'Under Liquidation': 2,
  'Strike Off': 3,
}
const GENERIC_SUFFIXES = new Set(['private', 'limited', 'india'])
const STOP_WORDS = new Set([
  'the', 'and', 'of', 'for', 'in', 'a', 'an', 'is', 'are', 'was', 'were',
  'be', 'to', 'at', 'on', 'by', 'with', 'from', 'as', 'this', 'that',
  'company', 'companies', 'located', 'near', 'which', 'may', 'have', 'has',
  'had', 'its', 'their', 'changed', 'earlier', 'please', 'check', 'find',
  'need', 'verify', 'status', 'incorporation', 'incorporated', 'date',
  'details', 'detail', 'info', 'information', 'about', 'want', 'know',
  'search', 'lookup', 'look', 'name', 'old', 'former', 'formerly',
])
export function normalizeText(text) {
  if (!text) return ''
  return String(text)
    .toLowerCase()
    .replace(/[.,\-_/()]+/g, ' ')
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .replace(/\s+/g, ' ')
    .trim()
}
// Removes generic legal/geographic words so Fuse.js matches brand & sector
export function stripGenericWords(text) {
  return normalizeText(text)
    .split(' ')
    .filter((w) => w && !GENERIC_SUFFIXES.has(w))
    .join(' ')
}
export function normalizeCin(text) {
  if (!text) return ''
  return String(text).toUpperCase().replace(/[^A-Z0-9]/g, '')
}
function compareNearTwins(a, b) {
  const statusDiff = (STATUS_PRIORITY[a.status] ?? 9) - (STATUS_PRIORITY[b.status] ?? 9)
  if (statusDiff !== 0) return statusDiff
  if (a.incorporated !== b.incorporated) {
    return b.incorporated.localeCompare(a.incorporated)
  }
  return b.paid_up_capital_inr - a.paid_up_capital_inr
}
export function createCompanySearcher(companies) {
  const indexed = companies.map((company) => ({
    ...company,
    _normName: normalizeText(company.name),
    _normOldName: normalizeText(company.old_name),
    _coreName: stripGenericWords(company.name),
    _coreOldName: stripGenericWords(company.old_name),
    _normCin: normalizeCin(company.company_number),
  }))
  // Build a set of known brand/sector tokens from the dataset for long-query extraction
  const knownTokens = new Set()
  for (const c of indexed) {
    for (const token of c._coreName.split(' ')) {
      if (token.length > 2) knownTokens.add(token)
    }
    if (c._coreOldName) {
      for (const token of c._coreOldName.split(' ')) {
        if (token.length > 2) knownTokens.add(token)
      }
    }
  }
  const fuseStrict = new Fuse(indexed, {
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.35,
    minMatchCharLength: 2,
    keys: [
      { name: '_coreName', weight: 0.45 },
      { name: '_normCin', weight: 0.30 },
      { name: '_coreOldName', weight: 0.25 },
    ],
  })
  const fuseRelaxed = new Fuse(indexed, {
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.6,
    minMatchCharLength: 2,
    keys: [
      { name: '_coreName', weight: 0.5 },
      { name: '_coreOldName', weight: 0.3 },
      { name: '_normCin', weight: 0.2 },
    ],
  })
  function applyFilters(list, { state, status }) {
    return list.filter((item) => {
      if (state && state !== 'All' && item.state !== state) return false
      if (status && status !== 'All' && item.status !== status) return false
      return true
    })
  }
  function extractLongQueryTerms(rawQuery) {
    const tokens = stripGenericWords(rawQuery)
      .split(' ')
      .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    // Prefer tokens that actually appear in our dataset (e.g., "everline foods")
    const matchedTokens = tokens.filter((w) => knownTokens.has(w))
    if (matchedTokens.length > 0) {
      return Array.from(new Set(matchedTokens)).slice(0, 4).join(' ')
    }
    // Fallback: first 4 non-filler words
    return tokens.slice(0, 4).join(' ')
  }
  function runRankedSearch(rawQuery) {
    const query = rawQuery.trim()
    let note = null
    let effectiveQuery = query
    // Handle very long searches (e.g., pasted legal text or full sentence)
    if (query.length > 80) {
      const cinMatch = query.match(CIN_REGEX)
      if (cinMatch) {
        effectiveQuery = cinMatch[0]
        note = `Long search detected — matching CIN "${effectiveQuery}".`
      } else {
        effectiveQuery = extractLongQueryTerms(query)
        note = `Long search shortened to key terms: "${effectiveQuery}".`
      }
    }
    const normQuery = normalizeText(effectiveQuery)
    const coreQuery = stripGenericWords(effectiveQuery)
    const normCinQuery = normalizeCin(effectiveQuery)
    const rankedMap = new Map()
    const addMatch = (company, rankTier, score, matchType) => {
      const existing = rankedMap.get(company.company_number)
      if (!existing || rankTier < existing.rankTier || (rankTier === existing.rankTier && score < existing.score)) {
        rankedMap.set(company.company_number, { company, rankTier, score, matchType })
      }
    }
    for (const c of indexed) {
      // 1. Exact CIN
      if (normCinQuery && c._normCin === normCinQuery) {
        addMatch(c, 1, 0, 'Exact CIN')
      }
      // 2. Exact name (keeps full name including Private/Limited/India)
      else if (normQuery && c._normName === normQuery) {
        addMatch(c, 2, 0, 'Exact Name')
      }
      // 3. Exact old_name (keeps full name)
      else if (normQuery && c._normOldName && c._normOldName === normQuery) {
        addMatch(c, 3, 0, 'Former Name')
      }
      // 4. Partial CIN (at least 4 chars)
      else if (normCinQuery.length >= 4 && c._normCin.includes(normCinQuery)) {
        addMatch(c, 4, 0.05, 'Partial CIN')
      }
    }
    // 5. Fuzzy matches via Fuse.js (uses core name without generic suffixes)
    const fuzzyQuery = coreQuery || normCinQuery
    if (fuzzyQuery) {
      const fuzzyHits = fuseStrict.search(fuzzyQuery)
      for (const hit of fuzzyHits) {
        const matchType =
          coreQuery && hit.item._coreOldName && hit.item._coreOldName.includes(coreQuery)
            ? 'Former Name'
            : 'Fuzzy Match'
        addMatch(hit.item, 5, hit.score ?? 0.5, matchType)
      }
    }
    const results = Array.from(rankedMap.values()).sort((a, b) => {
      if (a.rankTier !== b.rankTier) return a.rankTier - b.rankTier
      // Tightened tie tolerance so stronger matches stay above newer near-twins
      if (Math.abs(a.score - b.score) > 0.03) return a.score - b.score
      return compareNearTwins(a.company, b.company)
    })
    return { results, note, effectiveQuery }
  }
  return function search(rawQuery, filters = { state: 'All', status: 'All' }) {
    const query = (rawQuery || '').trim()
    // Empty search: return all (filtered & sorted cleanly)
    if (!query) {
      const filtered = applyFilters(indexed, filters)
        .sort(compareNearTwins)
        .map((company) => ({ company, matchType: null }))
      return {
        results: filtered,
        suggestions: [],
        hiddenByFilters: 0,
        note: null,
      }
    }
    const { results: unfiltered, note, effectiveQuery } = runRankedSearch(query)
    const filtered = unfiltered.filter((r) => {
      if (filters.state && filters.state !== 'All' && r.company.state !== filters.state) return false
      if (filters.status && filters.status !== 'All' && r.company.status !== filters.status) return false
      return true
    })
    // No match fallback
    if (filtered.length === 0) {
      const hiddenByFilters = unfiltered.length
      const suggestions = fuseRelaxed
        .search(stripGenericWords(effectiveQuery) || normalizeText(effectiveQuery))
        .slice(0, 3)
        .map((hit) => hit.item)
      return {
        results: [],
        suggestions,
        hiddenByFilters,
        note,
      }
    }
    return {
      results: filtered,
      suggestions: [],
      hiddenByFilters: 0,
      note,
    }
  }
}
```
Save the file and re-test those two queries in your browser:
- **`Bluepeak Pvt Ltd`** → should now surface only the actual `Bluepeak` companies at the top.
- **`I need to verify the status and incorporation date of Everline Foods Private Limited which may have changed its name earlier`** → should show the note `Long search shortened to key terms: "everline foods".` and return the matching `Everline Foods` companies (including former names).


## User
Both fixes seem to work great in the browser..
Before we head into Step 5 (deploying), I would like to make some improvements to the UI, it is pretty basic at the moment. As I prefer dark themes lets give it a nice sleek modern feel but still keep it clean and professional.
Here are some ideas which you can use
1. Use a deeper shade of charcoal or slate background with highlighted headings but don’t go for pure black.
2. Give the search bar a slight glow or highlight when in focus and style the examples.
3. The company cards should be easy to read (company name) and have the CINs in an area that is easily copied.
Please let me know what files need updating


## Gemini
You’ll need to update **4 files** (no changes needed to `src/utils/search.js` or `src/data/companies.json`):
1. `src/index.css` — Set the global dark slate background and crisp default text color.
2. `src/components/SearchBar.jsx` — Add a subtle focus glow, dark styling, and refined clickable example chips.
3. `src/components/CompanyCard.jsx` — Give cards strong visual hierarchy, dark-mode status badges, and a **one-click Copy CIN** button with instant `"Copied!"` feedback.
4. `src/components/NoResults.jsx` — Match the dark theme for empty states and `"Did you mean?"` suggestions.
5. `src/App.jsx` — Style the page shell, gradient-highlighted heading, stat pills, and dark filter dropdowns.
*(Make that 5 files including `src/components/NoResults.jsx` so nothing stays bright white.)*

#### 1. `src/index.css`
CSS
```
@import "tailwindcss";
@layer base {
  body {
    background-color: #0b1120;
    color: #e2e8f0;
    -webkit-font-smoothing: antialiased;
  }
}
```

#### 2. `src/components/SearchBar.jsx`
JavaScript
```
const EXAMPLES = [
  'Bluepeak',
  'Blupeek',
  'Everline Foods',
  'Sahyadria',
  'U26441RJ1988PLC100137',
]
export default function SearchBar({ query, onChange }) {
  return (
    <div className="space-y-3">
      <div className="group relative">
        <input
          type="text"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by company name, former name, CIN, or partial CIN..."
          className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-4 py-3.5 pr-20 text-base text-slate-100 placeholder-slate-400 shadow-lg shadow-black/25 outline-none transition duration-200 focus:border-sky-400/80 focus:bg-slate-900 focus:ring-4 focus:ring-sky-500/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-700 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-medium text-slate-400">Try:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => onChange(example)}
            className="rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1 font-medium text-slate-300 transition hover:border-sky-400/60 hover:bg-sky-500/15 hover:text-sky-300"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  )
}
```

#### 3. `src/components/CompanyCard.jsx`
JavaScript
```
import { useState } from 'react'
const STATUS_STYLES = {
  Active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Amalgamated: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'Under Liquidation': 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  'Strike Off': 'bg-slate-700/50 text-slate-300 border-slate-600/60',
}
function formatCapital(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—'
  if (amount >= 1e7) return `₹${(amount / 1e7).toFixed(2)} Cr`
  if (amount >= 1e5) return `₹${(amount / 1e5).toFixed(2)} L`
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}
export default function CompanyCard({ company, matchType }) {
  const [copied, setCopied] = useState(false)
  const statusClass =
    STATUS_STYLES[company.status] || 'bg-slate-700/50 text-slate-300 border-slate-600/60'
  const handleCopyCin = async () => {
    try {
      await navigator.clipboard.writeText(company.company_number)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard fallback ignored if blocked by browser permissions
    }
  }
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-md shadow-black/20 transition duration-150 hover:border-slate-700 hover:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold tracking-tight text-slate-50">
            {company.name}
          </h3>
          {company.old_name && (
            <p className="mt-0.5 text-xs text-slate-400">
              <span className="font-medium text-amber-300">Formerly:</span>{' '}
              <span className="text-slate-300">{company.old_name}</span>
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {matchType && (
            <span className="rounded-full border border-sky-500/30 bg-sky-500/15 px-2.5 py-0.5 text-xs font-medium text-sky-300">
              {matchType}
            </span>
          )}
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass}`}>
            {company.status}
          </span>
        </div>
      </div>
      {/* Copyable CIN row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            CIN
          </span>
          <span className="select-all font-mono text-xs text-sky-200 sm:text-sm">
            {company.company_number}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopyCin}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
            copied
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-sky-400/60 hover:text-sky-300'
          }`}
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-3 text-xs">
        <div>
          <span className="block text-slate-500">State</span>
          <span className="font-medium text-slate-200">{company.state}</span>
        </div>
        <div>
          <span className="block text-slate-500">Incorporated</span>
          <span className="font-medium text-slate-200">{company.incorporated}</span>
        </div>
        <div>
          <span className="block text-slate-500">Paid-up Capital</span>
          <span className="font-medium text-slate-200">
            {formatCapital(company.paid_up_capital_inr)}
          </span>
        </div>
      </div>
    </div>
  )
}
```

#### 4. `src/components/NoResults.jsx`
JavaScript
```
export default function NoResults({
  query,
  hiddenByFilters,
  suggestions,
  onClearFilters,
  onSelectSuggestion,
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/60 p-8 text-center">
      <h3 className="text-base font-semibold text-slate-100">
        No companies found for &ldquo;{query}&rdquo;
      </h3>
      {hiddenByFilters > 0 ? (
        <div className="mt-3">
          <p className="text-sm text-slate-400">
            Found <span className="font-semibold text-slate-100">{hiddenByFilters}</span> matching{' '}
            {hiddenByFilters === 1 ? 'company' : 'companies'} hidden by your current State/Status filters.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-3 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <p className="mt-2 text-sm text-slate-400">
          Try searching by brand name (e.g., Bluepeak), sector (e.g., Chemicals), former name, or the last 6 digits of the CIN.
        </p>
      )}
      {suggestions.length > 0 && (
        <div className="mt-5 border-t border-slate-800 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Did you mean?</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {suggestions.map((item) => (
              <button
                key={item.company_number}
                type="button"
                onClick={() => onSelectSuggestion(item.name)}
                className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/60 hover:bg-sky-500/15 hover:text-sky-300"
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

#### 5. `src/App.jsx`
JavaScript
```
import { useMemo, useState } from 'react'
import companies from './data/companies.json'
import { createCompanySearcher } from './utils/search'
import SearchBar from './components/SearchBar'
import CompanyCard from './components/CompanyCard'
import NoResults from './components/NoResults'
const PAGE_SIZE = 30
export default function App() {
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const searchCompanies = useMemo(() => createCompanySearcher(companies), [])
  const states = useMemo(
    () => ['All', ...Array.from(new Set(companies.map((c) => c.state))).sort()],
    [],
  )
  const statuses = useMemo(
    () => ['All', ...Array.from(new Set(companies.map((c) => c.status))).sort()],
    [],
  )
  const activeCount = useMemo(
    () => companies.filter((c) => c.status === 'Active').length,
    [],
  )
  const oldNameCount = useMemo(
    () => companies.filter((c) => c.old_name !== null).length,
    [],
  )
  const { results, suggestions, hiddenByFilters, note } = useMemo(
    () => searchCompanies(query, { state: stateFilter, status: statusFilter }),
    [searchCompanies, query, stateFilter, statusFilter],
  )
  const handleQueryChange = (value) => {
    setQuery(value)
    setVisibleCount(PAGE_SIZE)
  }
  const clearFilters = () => {
    setStateFilter('All')
    setStatusFilter('All')
    setVisibleCount(PAGE_SIZE)
  }
  const shownResults = results.slice(0, visibleCount)
  const hasFilters = stateFilter !== 'All' || statusFilter !== 'All'
  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <header className="mb-7">
          <h1 className="bg-gradient-to-r from-white via-sky-100 to-sky-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            Company Search
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Search{' '}
            <span className="font-medium text-slate-200">{companies.length} Indian companies</span>{' '}
            ({activeCount} Active, {oldNameCount} with former names) by CIN, name, or previous name.
          </p>
        </header>
        <div className="space-y-4">
          <SearchBar query={query} onChange={handleQueryChange} />
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 outline-none transition focus:border-sky-400"
            >
              {states.map((s) => (
                <option key={s} value={s} className="bg-slate-900 text-slate-200">
                  {s === 'All' ? 'All States' : s}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 outline-none transition focus:border-sky-400"
            >
              {statuses.map((st) => (
                <option key={st} value={st} className="bg-slate-900 text-slate-200">
                  {st === 'All' ? 'All Statuses' : st}
                </option>
              ))}
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-sky-400 hover:text-sky-300 hover:underline"
              >
                Reset filters
              </button>
            )}
            <span className="ml-auto text-xs font-medium text-slate-400">
              {results.length} {results.length === 1 ? 'company' : 'companies'}
            </span>
          </div>
          {note && (
            <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2 text-xs text-sky-200">
              {note}
            </div>
          )}
        </div>
        <main className="mt-6 space-y-3">
          {results.length === 0 ? (
            <NoResults
              query={query}
              hiddenByFilters={hiddenByFilters}
              suggestions={suggestions}
              onClearFilters={clearFilters}
              onSelectSuggestion={handleQueryChange}
            />
          ) : (
            <>
              {shownResults.map(({ company, matchType }) => (
                <CompanyCard
                  key={company.company_number}
                  company={company}
                  matchType={matchType}
                />
              ))}
              {results.length > visibleCount && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
                  >
                    Show more ({results.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
```
Save those files and check it in your browser. Once you're happy with the look, let me know and we'll move to **Step 5** (deploying to Vercel, Netlify, or GitHub Pages).


## User
You have used dark blue theme , which feel like ai default dark theme color palette. Can you suggest 3-4 different color palettes(without blue) and I will pick one and swap the colors into my code.


## Gemini
Fair point—slate + sky blue is definitely the default AI dark theme. Here are 4 distinct, blue-free dark palettes that still look crisp and professional for CAs and lawyers.
Each one maps directly to the Tailwind classes you already have in your 5 files so you can do a quick find-and-replace.

#### 1. Warm Charcoal & Amber Gold (Refined, editorial, legal/finance vibe)
Deep neutral charcoal with warm gold highlights—zero blue tint anywhere.
- **Background:** `#121210` (replaces `#0b1120`)
- **Cards / Surface:** `bg-stone-900` (`#1c1917`), border `border-stone-800`
- **Heading Gradient:** `from-stone-50 via-amber-100 to-amber-400`
- **Accent / Focus Glow:** `amber-400` / `amber-500` (`focus:border-amber-400/80 focus:ring-amber-500/20`)
- **CIN Text:** `text-amber-200`
- **Match Type Pill:** `border-amber-500/30 bg-amber-500/15 text-amber-300`

#### 2. Obsidian & Emerald (Fintech, data-first, crisp)
True dark neutral zinc paired with muted emerald green—feels like a modern financial terminal.
- **Background:** `#0d0f0e` (replaces `#0b1120`)
- **Cards / Surface:** `bg-zinc-900` (`#18181b`), border `border-zinc-800`
- **Heading Gradient:** `from-white via-emerald-100 to-emerald-400`
- **Accent / Focus Glow:** `emerald-400` / `emerald-500` (`focus:border-emerald-400/80 focus:ring-emerald-500/20`)
- **CIN Text:** `text-emerald-200`
- **Match Type Pill:** `border-emerald-500/30 bg-emerald-500/15 text-emerald-300`

#### 3. Espresso & Terracotta (Warm, understated, distinctive)
Rich brownish-charcoal with muted copper/terracotta accents—standout without looking loud.
- **Background:** `#141110` (replaces `#0b1120`)
- **Cards / Surface:** `bg-neutral-900` (`#171717`), border `border-neutral-800`
- **Heading Gradient:** `from-neutral-50 via-orange-100 to-orange-400`
- **Accent / Focus Glow:** `orange-400` / `orange-500` (`focus:border-orange-400/80 focus:ring-orange-500/20`)
- **CIN Text:** `text-orange-200`
- **Match Type Pill:** `border-orange-500/30 bg-orange-500/15 text-orange-300`

#### 4. Graphite & Violet (Sleek, modern, high-contrast)
Neutral dark graphite with soft violet/lavender accents—sharp and contemporary without feeling neon.
- **Background:** `#111014` (replaces `#0b1120`)
- **Cards / Surface:** `bg-zinc-900`, border `border-zinc-800`
- **Heading Gradient:** `from-white via-violet-100 to-violet-400`
- **Accent / Focus Glow:** `violet-400` / `violet-500` (`focus:border-violet-400/80 focus:ring-violet-500/20`)
- **CIN Text:** `text-violet-200`
- **Match Type Pill:** `border-violet-500/30 bg-violet-500/15 text-violet-300`
Let me know which one you pick and I can either give you the exact find-and-replace pairs or jump straight into **Step 5** (deployment).


## User
I'll choose Warm Charcoal & Amber Gold.
Give me the exact places in those 5 files where I need to swap, then we can move straight to step 5


## Gemini
You can do this in about 2 minutes with VS Code’s **Find & Replace** (`Ctrl + Shift + H` across the whole `src/` folder) followed by **one quick tweak** on the `slate-950` / hex background:

#### 1. Global Find & Replace (across all 5 files)
Press `Ctrl + Shift + H` in VS Code and run these 3 replacements in order:
- `#0b1120` → `#121210` *(deep warm charcoal background)*
- `slate` → `stone` *(switches all surfaces, borders, and neutral text from cool blue-slate to warm charcoal)*
- `sky` → `amber` *(switches focus glow, CIN text, match pills, and buttons to amber gold)*

#### 2. Two quick manual tweaks (optional, for extra polish)
- **`src/components/CompanyCard.jsx`**: Because `sky` became `amber`, the **Match Type** pill and the **`Formerly:`** label will both be amber. If you want a subtle contrast, leave the pill as `amber` and change `Formerly:` text from `text-amber-300` to `text-stone-300 underline decoration-amber-500/60`.
- **`src/App.jsx`**: On the `<h1>` gradient, check that it reads:
`from-stone-50 via-amber-100 to-amber-400`
*(After replacing, `src/index.css` should have `background-color: #121210;` and `color: #e7e5e4;`—`stone-200`.)*

#### Step 5: Build Check & Deploy
1. **Test the production build locally** in your terminal:Bash
```
npm run build
```
Confirm it finishes with no errors and creates a `dist/` folder. (You can also run `npm run preview` to check the exact built app in your browser.)
2. **Push to GitHub** (if you haven't already):Bash
```
git init
git add .
git commit -m "Initial commit: Company Search app"
git branch -M main
git remote add origin https://github.com/<your-username>/company-search.git
git push -u origin main
```
3. **Deploy to Vercel (fastest option — ~2 minutes):**
  - Go to [vercel.com](https://vercel.com), sign in with GitHub, and click **Add New → Project**.
  - Import your `company-search` repository.
  - Vercel auto-detects **Vite** (`npm run build`, output folder `dist/`). Just click **Deploy**.
  - You'll get a live URL right away, and any future `git push` automatically redeploys.
*(Alternative: Netlify works the exact same way—connect your GitHub repo, build command `npm run build`, publish directory `dist`. For GitHub Pages, you'd add `base: '/company-search/'` to `vite.config.js` and deploy the `dist/` folder via GitHub Actions.)*
Once you swap the colors and run `npm run build`, let me know if you hit any errors or want help with the final deploy link!


## User


## Gemini
Awesome—glad the Warm Charcoal & Amber Gold theme looks good.
Here’s a quick checklist as you go through **Step 5** so nothing trips you up:
1. **Production build:** Run `npm run build` in the terminal and make sure it finishes cleanly with no errors and creates `dist/`.
2. **Optional preview:** Run `npm run preview` to spot-check the actual production bundle (try `Bluepeak Pvt Ltd`, `Blupeek`, `Everline Foods`, a copy-CIN click, and the long pasted sentence).
3. **Push to GitHub & Deploy:** Commit and push your repo, then import it into Vercel (or Netlify)—both auto-detect Vite (`npm run build`, output `dist/`).
If you hit any build errors, Git issues, or deployment snags along the way, just paste the error here and we'll sort it out.


## User


## Gemini

#### Step 5: Build Check & Deploy
1. **Test the production build locally** in your terminal:Bash
```
npm run build
```
Confirm it finishes with no errors and creates a `dist/` folder. (You can also run `npm run preview` to test the exact built app in your browser—try `Bluepeak Pvt Ltd`, `Blupeek`, `Everline Foods`, a copy-CIN click, and the long pasted sentence.)
2. **Push to GitHub** (if you haven't already):Bash
```
git init
git add .
git commit -m "Initial commit: Company Search app"
git branch -M main
git remote add origin https://github.com/<your-username>/company-search.git
git push -u origin main
```
3. **Deploy to Vercel (fastest option — ~2 minutes):**
  - Go to [vercel.com](https://vercel.com), sign in with GitHub, and click **Add New → Project**.
  - Import your `company-search` repository.
  - Vercel auto-detects **Vite** (`npm run build`, output folder `dist/`). Just click **Deploy**.
  - You'll get a live URL right away, and any future `git push` automatically redeploys.
*(Alternatives: Netlify works the same way—connect your GitHub repo with build command `npm run build` and publish directory `dist`. For GitHub Pages, add `base: '/company-search/'` to `vite.config.js` and deploy the `dist/` folder via GitHub Actions.)*
Let me know if you hit any errors during the build, Git push, or deployment!


## User


## Gemini
Nice—getting it pushed to GitHub is usually the trickiest part.
For deployment, **Vercel** is the quickest path from here:
1. Go to **vercel.com** and sign in with your GitHub account.
2. Click **Add New → Project** and select your `company-search` repository.
3. Leave the auto-detected settings as they are:
  - **Framework Preset:** Vite
  - **Build Command:** `npm run build`
  - **Output Directory:** `dist`
4. Click **Deploy**. It should finish in under a minute and give you a live `.vercel.app` link.
Once it's live, do a quick smoke test on the deployed URL—try `Bluepeak Pvt Ltd`, `Blupeek`, `Everline Foods`, a copy-CIN click, and the long pasted sentence. If anything looks off or you'd rather deploy on Netlify or GitHub Pages instead, let me know!


## User
[https://company-search-rho.vercel.app](https://company-search-rho.vercel.app)
It's live now


## Gemini
Congrats on getting it live at **https://company-search-rho.vercel.app**—from CSV exploration to a deployed, zero-backend React + Fuse.js app in one smooth run.
Before you share it, here’s a quick 30-second smoke test on the live URL:
- **Exact & partial CIN:** `U26441RJ1988PLC100137` and `100137` (plus the **Copy** button)
- **Suffix normalization:** `Bluepeak Pvt Ltd` (should surface actual `Bluepeak` companies, not all 506 `Private Limited` rows)
- **Typo tolerance:** `Blupeek` and `Sahyadria`
- **Former name:** `Everline Foods`
- **Long pasted sentence:** `I need to verify the status and incorporation date of Everline Foods Private Limited which may have changed its name earlier`
- **No match + filter combo:** Confirm `"Did you mean?"` and `"Clear filters"` both show up cleanly
Since you're all set for the FileSure submission, if you'd like help tightening your `README.md` or outlining a quick walkthrough video script covering the search fixes and design choices, just say the word.


## User


## Gemini
Here is a clean, ready-to-paste `README.md` for your GitHub repository. It highlights the live demo, the exact search & ranking logic (including the two real-world bugs you caught and fixed), and how to run the project locally.
Markdown
```

#### Company Search
A fast, zero-backend client-side web application for searching **600 Indian companies** by Corporate Identification Number (CIN), current name, or former name. Built for CAs, lawyers, and business owners who may not know a company's exact registered name.
**Live Demo:** [https://company-search-rho.vercel.app](https://company-search-rho.vercel.app)

---

##### Features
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

##### Tech Stack
- **Frontend:** React + Vite
- **Styling:** Tailwind CSS (`@tailwindcss/vite`)
- **Search:** Fuse.js
- **Data:** Static JSON (`src/data/companies.json`) converted from `companies.csv`
- **Deployment:** Vercel

---

##### Key Search & Ranking Fixes
During browser testing, two ranking bugs were identified and fixed in `src/utils/search.js`:
1. **Generic Suffix Dilution (`Bluepeak Pvt Ltd`):** Expanding `Pvt Ltd` to `private limited` inside fuzzy matching caused 500+ unrelated `Private Limited` companies to match.  
   *Fix:* Kept the full normalized name for **exact matching**, but introduced `stripGenericWords()` to remove `private`, `limited`, and `india` from the fuzzy index and query. Tightened near-tie score tolerance from `0.08` to `0.03`.
2. **Long Queries Without a CIN:** Pasting a full sentence (e.g., *"I need to verify the status and incorporation date of Everline Foods Private Limited which may have changed its name earlier"*) previously returned no results because the first four non-stop words were generic verbs.  
   *Fix:* Added a vocabulary check against core brand/sector tokens from the dataset and expanded stop-word filtering so meaningful terms (`everline foods`) are extracted automatically.

---

##### Dataset Overview (`companies.csv`)
- **Total rows:** 600 unique CINs
- **Companies with `old_name`:** 90 (15.0%)
- **Exact duplicate `name` values:** 176
- **States:** 10 (Uttar Pradesh, Delhi, Gujarat, Rajasthan, Karnataka, Maharashtra, West Bengal, Tamil Nadu, Kerala, Telangana)
- **Statuses:** Active (339), Amalgamated (91), Strike Off (85), Under Liquidation (85)
- **Incorporation range:** Jan 1985 – Dec 2024
- **Paid-up capital:** ₹2.00 L – ₹4.99 Cr

---

##### Project Structure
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
```

##### Run Locally
Bash
```

#### 1. Install dependencies
npm install

#### 2. (Optional) Regenerate JSON from CSV
node scripts/convertCsv.js

#### 3. Start development server
npm run dev

#### 4. Build for production
npm run build
```

##### Test Queries to Try
- `U26441RJ1988PLC100137` — Exact CIN match
- `100137` — Partial CIN match
- `Bluepeak Pvt Ltd` — Suffix normalization + near-twin sorting
- `Blupeek` / `Sahyadria` — Fuzzy typo tolerance
- `Everline Foods` — Former name (`old_name`) match
- `I need to verify the status and incorporation date of Everline Foods Private Limited which may have changed its name earlier` — Long query extraction
```
To add it to GitHub: replace your existing `README.md` in VS Code with the content above, then run:
```bash
git add README.md
git commit -m "Add project README"
git push
```


## User


## Gemini
You're welcome! You've got a clean, live app with real edge-case fixes and a solid `README.md` ready to show off.
Best of luck with the FileSure submission—feel free to reach out anytime if you want to tweak the app, prep for a walkthrough/interview, or dive into your next project.