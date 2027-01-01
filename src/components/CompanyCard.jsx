import { useState } from 'react'

const STATUS_STYLES = {
  Active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Amalgamated: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'Under Liquidation': 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  'Strike Off': 'bg-stone-700/50 text-stone-300 border-stone-600/60',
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
    STATUS_STYLES[company.status] || 'bg-stone-700/50 text-stone-300 border-stone-600/60'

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
    <div className="rounded-xl border border-stone-800 bg-stone-900/80 p-4 shadow-md shadow-black/20 transition duration-150 hover:border-stone-700 hover:bg-stone-900">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold tracking-tight text-stone-50">
            {company.name}
          </h3>
          {company.old_name && (
            <p className="mt-0.5 text-xs text-stone-400">
              <span className="font-medium text-amber-300">Formerly:</span>{' '}
              <span className="text-stone-300">{company.old_name}</span>
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {matchType && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
              {matchType}
            </span>
          )}
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass}`}>
            {company.status}
          </span>
        </div>
      </div>

      {/* Copyable CIN row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-800 bg-stone-950/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
            CIN
          </span>
          <span className="select-all font-mono text-xs text-amber-200 sm:text-sm">
            {company.company_number}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopyCin}
          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
            copied
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border-stone-700 bg-stone-800 text-stone-300 hover:border-amber-400/60 hover:text-amber-300'
          }`}
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-4 border-t border-stone-800/80 pt-3 text-xs">
        <div>
          <span className="block text-stone-500">State</span>
          <span className="font-medium text-stone-200">{company.state}</span>
        </div>
        <div>
          <span className="block text-stone-500">Incorporated</span>
          <span className="font-medium text-stone-200">{company.incorporated}</span>
        </div>
        <div>
          <span className="block text-stone-500">Paid-up Capital</span>
          <span className="font-medium text-stone-200">
            {formatCapital(company.paid_up_capital_inr)}
          </span>
        </div>
      </div>
    </div>
  )
}