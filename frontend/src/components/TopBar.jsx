const RANGES = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '90D' },
];

export default function TopBar({ title, subtitle, range, onRangeChange, actions }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-base-border px-6 py-5">
      <div>
        <h1 className="font-display text-xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-ink-muted mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {onRangeChange && (
          <div className="flex rounded-lg border border-base-border bg-base-panel p-1">
            {RANGES.map((r) => (
              <button
                key={r.value}
                onClick={() => onRangeChange(r.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                  range === r.value
                    ? 'bg-signal text-base'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
        {actions}
      </div>
    </header>
  );
}
