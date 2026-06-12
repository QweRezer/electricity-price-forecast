import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export function ForecastChart({ data }) {
  const formatted = data.map(d => ({
    ...d,
    time: d.time.slice(11, 16),
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={formatted}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis dataKey="time" tick={{ fontSize: 11 }} interval={Math.floor(data.length / 8)} />
        <YAxis unit="€" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
        <Tooltip formatter={(v, n) => [`${v.toFixed(2)} EUR/MWh`, n === 'actual' ? 'Факт' : 'Прогноз']} />
        <Legend formatter={v => v === 'actual' ? 'Факт' : 'Прогноз'} />
        <Line type="monotone" dataKey="actual"   stroke="#1D9E75" dot={false} strokeWidth={2} name="actual" />
        <Line type="monotone" dataKey="forecast" stroke="#7F77DD" dot={false} strokeWidth={2} strokeDasharray="5 5" name="forecast" />
      </LineChart>
    </ResponsiveContainer>
  )
}
