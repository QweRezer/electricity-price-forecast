import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#1D9E75', '#4BAF87', '#7F77DD', '#EF9F27', '#D0D0D0']

export function ModelCompareChart({ models }) {
  const sorted = [...models].sort((a, b) => a.MAE - b.MAE)

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={sorted} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis type="number" unit=" €" tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="model" tick={{ fontSize: 12 }} width={120} />
        <Tooltip formatter={v => [`${v} EUR/MWh`, 'MAE']} />
        <Bar dataKey="MAE" radius={[0, 6, 6, 0]}>
          {sorted.map((_, i) => <Cell key={i} fill={COLORS[i] || '#ccc'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
