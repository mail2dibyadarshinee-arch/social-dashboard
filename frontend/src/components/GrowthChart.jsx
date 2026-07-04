import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';

export default function GrowthChart({ series = [] }) {
  if (series.length === 0) {
    return <EmptyState message="No accounts tracked yet" />;
  }

  // Merge per-account series into a single array keyed by date for recharts
  const dateSet = new Set();
  series.forEach((s) => s.series.forEach((p) => dateSet.add(p.date)));
  const dates = Array.from(dateSet).sort();

  const merged = dates.map((date) => {
    const row = { date };
    series.forEach((s) => {
      const point = s.series.find((p) => p.date === date);
      row[`@${s.username}`] = point ? point.followers : null;
    });
    return row;
  });

  const colorFor = (username) => {
    const account = series.find((s) => s.username === username);
    return account?.platform_color || 'var(--color-signal)';
  };

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={merged} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(d) => format(parseISO(d), 'MMM d')}
            stroke="var(--color-ink-muted)"
            tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
            minTickGap={30}
          />
          <YAxis
            stroke="var(--color-ink-muted)"
            tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
            tickFormatter={(v) => new Intl.NumberFormat('en', { notation: 'compact' }).format(v)}
            width={44}
          />
          <Tooltip
            contentStyle={{ background: 'var(--chart-tooltip-bg)', border: '1px solid var(--chart-tooltip-border)', borderRadius: 8, fontSize: 12, boxShadow: 'var(--chart-tooltip-shadow)' }}
            labelFormatter={(d) => format(parseISO(d), 'MMM d, yyyy')}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {series.map((s) => (
            <Line
              key={s.username}
              type="monotone"
              dataKey={`@${s.username}`}
              stroke={colorFor(s.username)}
              strokeWidth={2}
              dot={false}
              connectNulls
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function EmptyState({ message }) {
  return (
    <div className="h-72 flex items-center justify-center text-sm text-ink-dim border border-dashed border-base-border rounded-lg">
      {message}
    </div>
  );
}
