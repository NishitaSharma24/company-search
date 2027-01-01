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