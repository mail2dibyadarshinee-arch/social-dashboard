import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function PlatformBreakdown({ data = [] }) {
  if (data.length === 0) return null;

  const chartData = data.map((d) => ({
    platform: d.platform,
    engagements: Number(d.engagements),
    color: d.platform_color,
  }));

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
          <XAxis
            type="number"
            stroke="var(--color-ink-muted)"
            tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
            tickFormatter={(v) => new Intl.NumberFormat('en', { notation: 'compact' }).format(v)}
          />
          <YAxis
            type="category"
            dataKey="platform"
            stroke="var(--color-ink-muted)"
            tick={{ fontSize: 12, textTransform: 'capitalize' }}
            width={70}
          />
          <Tooltip
            contentStyle={{ background: 'var(--chart-tooltip-bg)', border: '1px solid var(--chart-tooltip-border)', borderRadius: 8, fontSize: 12, boxShadow: 'var(--chart-tooltip-shadow)' }}
            cursor={{ fill: 'var(--color-base-hover)' }}
          />
          <Bar dataKey="engagements" radius={[0, 6, 6, 0]} barSize={28} isAnimationActive={false}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
