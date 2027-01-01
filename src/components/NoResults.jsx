export default function NoResults({
  query,
  hiddenByFilters,
  suggestions,
  onClearFilters,
  onSelectSuggestion,
}) {
  return (
    <div className="rounded-xl border border-dashed border-stone-700 bg-stone-900/60 p-8 text-center">
      <h3 className="text-base font-semibold text-stone-100">
        No companies found for &ldquo;{query}&rdquo;
      </h3>

      {hiddenByFilters > 0 ? (
        <div className="mt-3">
          <p className="text-sm text-stone-400">
            Found <span className="font-semibold text-stone-100">{hiddenByFilters}</span> matching{' '}
            {hiddenByFilters === 1 ? 'company' : 'companies'} hidden by your current State/Status filters.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-3 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 transition hover:bg-amber-400"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <p className="mt-2 text-sm text-stone-400">
          Try searching by brand name (e.g., Bluepeak), sector (e.g., Chemicals), former name, or the last 6 digits of the CIN.
        </p>
      )}

      {suggestions.length > 0 && (
        <div className="mt-5 border-t border-stone-800 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Did you mean?</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {suggestions.map((item) => (
              <button
                key={item.company_number}
                type="button"
                onClick={() => onSelectSuggestion(item.name)}
                className="rounded-full border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-300"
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