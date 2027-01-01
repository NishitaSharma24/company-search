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
    <div className="min-h-screen bg-[#121210] text-stone-100">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <header className="mb-7">
          <h1 className="bg-gradient-to-r from-white via-amber-100 to-amber-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            Company Search
          </h1>
          <p className="mt-2 text-sm text-stone-400">
            Search{' '}
            <span className="font-medium text-stone-200">{companies.length} Indian companies</span>{' '}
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
              className="rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 text-sm text-stone-200 outline-none transition focus:border-amber-400"
            >
              {states.map((s) => (
                <option key={s} value={s} className="bg-stone-900 text-stone-200">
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
              className="rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 text-sm text-stone-200 outline-none transition focus:border-amber-400"
            >
              {statuses.map((st) => (
                <option key={st} value={st} className="bg-stone-900 text-stone-200">
                  {st === 'All' ? 'All Statuses' : st}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-amber-400 hover:text-amber-300 hover:underline"
              >
                Reset filters
              </button>
            )}

            <span className="ml-auto text-xs font-medium text-stone-400">
              {results.length} {results.length === 1 ? 'company' : 'companies'}
            </span>
          </div>

          {note && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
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
                    className="rounded-lg border border-stone-700 bg-stone-900 px-5 py-2 text-sm font-medium text-stone-200 transition hover:border-stone-500 hover:bg-stone-800"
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