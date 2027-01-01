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
          className="w-full rounded-xl border border-stone-700/80 bg-stone-900/90 px-4 py-3.5 pr-20 text-base text-stone-100 placeholder-stone-400 shadow-lg shadow-black/25 outline-none transition duration-200 focus:border-amber-400/80 focus:bg-stone-900 focus:ring-4 focus:ring-amber-500/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-3 top-1/2 -transtone-y-1/2 rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-300 transition hover:border-stone-500 hover:bg-stone-700 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-medium text-stone-400">Try:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => onChange(example)}
            className="rounded-full border border-stone-700/80 bg-stone-800/70 px-3 py-1 font-medium text-stone-300 transition hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-300"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  )
}