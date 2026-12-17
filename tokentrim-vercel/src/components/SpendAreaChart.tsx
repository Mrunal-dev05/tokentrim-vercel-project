import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

type SpendPoint = {
  name: string;
  current: number;
  optimized: number;
};

type SpendAreaChartProps = {
  data: SpendPoint[];
  compact?: boolean;
};

export default function SpendAreaChart({ data, compact = false }: SpendAreaChartProps) {
  if (compact) {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="ttModalCurrent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb7185" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#fb7185" stopOpacity={0.01} />
            </linearGradient>
            <linearGradient id="ttModalOptimized" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="current" stroke="#fb7185" strokeWidth={2} fill="url(#ttModalCurrent)" />
          <Area type="monotone" dataKey="optimized" stroke="#10b981" strokeWidth={2} fill="url(#ttModalOptimized)" />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
        <defs>
          <linearGradient id="ttCurrentFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb7185" stopOpacity={0.30} />
            <stop offset="95%" stopColor="#fb7185" stopOpacity={0.015} />
          </linearGradient>
          <linearGradient id="ttOptimizedFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.30} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0.015} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 5" stroke="#1e2a3a" vertical={false} />
        <XAxis dataKey="name" stroke="#718096" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#718096"
          fontSize={11}
          tickFormatter={(value) => `$${Number(value).toLocaleString()}`}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          formatter={(value, name) => [
            `$${Number(value).toLocaleString()}/mo`,
            name === 'current' ? 'Current spend' : 'Optimized spend'
          ]}
          contentStyle={{
            backgroundColor: '#0b1626',
            borderColor: '#26384d',
            borderRadius: '12px',
            color: '#f8fafc'
          }}
        />
        <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
        <Area type="monotone" dataKey="current" name="Current spend" stroke="#fb7185" strokeWidth={2.5} fill="url(#ttCurrentFill)" activeDot={{ r: 4 }} />
        <Area type="monotone" dataKey="optimized" name="Optimized spend" stroke="#10b981" strokeWidth={2.5} fill="url(#ttOptimizedFill)" activeDot={{ r: 4 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
