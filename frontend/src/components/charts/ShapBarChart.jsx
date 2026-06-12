import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export function ShapBarChart({ features }) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={features} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis type="number" tick={{ fontSize: 11 }} unit=" €" />
        <YAxis type="category" dataKey="feature" tick={{ fontSize: 11 }} width={180} />
        <Tooltip formatter={v => [`${v.toFixed(4)} EUR/MWh`, 'SHAP важливість']} />
        <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
          {features.map((_, i) => (
            <Cell key={i} fill={i === 0 ? '#1D9E75' : i < 5 ? '#4BAF87' : '#A8D8C8'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
