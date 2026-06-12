export function MetricCard({ label, value, unit, color }) {
  return (
    <div style={{
      background: 'white', borderRadius: 12, padding: '1.2rem 1.5rem',
      boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
      borderLeft: `4px solid ${color}`,
    }}>
      <p style={{ margin: '0 0 6px', fontSize: 13, color: '#777' }}>{label}</p>
      <p style={{ margin: 0, fontSize: 28, fontWeight: 600, color: '#222' }}>
        {value}
        <span style={{ fontSize: 14, fontWeight: 400, color: '#999', marginLeft: 4 }}>{unit}</span>
      </p>
    </div>
  )
}
