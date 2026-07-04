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
          <CartesianGrid strokeDasharray="3 3" stroke="#232B3D" horizontal={false} />
          <XAxis
            type="number"
            stroke="#5C6880"
            tick={{ fontSize: 11, fontFamily: 'JetBrains Mono' }}
            tickFormatter={(v) => new Intl.NumberFormat('en', { notation: 'compact' }).format(v)}
          />
          <YAxis
            type="category"
            dataKey="platform"
            stroke="#5C6880"
            tick={{ fontSize: 12, textTransform: 'capitalize' }}
            width={70}
          />
          <Tooltip
            contentStyle={{ background: '#161D2B', border: '1px solid #232B3D', borderRadius: 8, fontSize: 12 }}
            cursor={{ fill: '#1C2434' }}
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
