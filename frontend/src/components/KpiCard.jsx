import { AreaChart, Area, ResponsiveContainer } from 'recharts';

function formatCompact(n) {
  if (n === null || n === undefined) return '—';
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

export default function KpiCard({ label, value, changePct, sparkline, suffix = '', accent = 'var(--color-signal)' }) {
  const isPositive = (changePct ?? 0) >= 0;
  return (
    <div className="rounded-xl border border-base-border bg-base-panel p-5 shadow-panel">
      <div className="flex items-start justify-between">
        <p className="text-xs uppercase tracking-wider text-ink-muted">{label}</p>
        {changePct !== undefined && (
          <span
            className={`text-xs font-mono font-medium px-1.5 py-0.5 rounded ${
              isPositive ? 'text-positive bg-positive/10' : 'text-negative bg-negative/10'
            }`}
          >
            {isPositive ? '▲' : '▼'} {Math.abs(changePct)}%
          </span>
        )}
      </div>

      <p className="mt-2 font-mono text-2xl font-semibold tabular text-ink">
        {formatCompact(value)}
        {suffix}
      </p>

      {sparkline && sparkline.length > 1 && (
        <div className="h-10 mt-3 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkline}>
              <defs>
                <linearGradient id={`spark-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={accent} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke={accent}
                strokeWidth={1.5}
                fill={`url(#spark-${label})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
