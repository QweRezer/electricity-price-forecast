import { useState, useEffect } from 'react'
import { getForecast, getMetrics, getShap } from './api/forecast'
import { ForecastChart } from './components/charts/ForecastChart'
import { ModelCompareChart } from './components/charts/ModelCompareChart'
import { ShapBarChart } from './components/charts/ShapBarChart'
import { MetricCard } from './components/ui/MetricCard'

export default function App() {
  const [forecast, setForecast] = useState(null)
  const [metrics,  setMetrics]  = useState(null)
  const [shap,     setShap]     = useState(null)
  const [horizon,  setHorizon]  = useState(24)
  const [loading,  setLoading]  = useState(true)
  const [tab,      setTab]      = useState('forecast')

  useEffect(() => {
    setLoading(true)
    Promise.all([getForecast(horizon), getMetrics(), getShap()])
      .then(([f, m, s]) => {
        setForecast(f.data)
        setMetrics(m.data)
        setShap(s.data)
      })
      .finally(() => setLoading(false))
  }, [horizon])

  const tft = metrics?.models?.find(m => m.model === 'TFT')

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fa', fontFamily: 'system-ui, sans-serif' }}>

      {/* Header */}
      <div style={{ background: '#1D9E75', color: 'white', padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>⚡ Electricity Price Forecast</h1>
          <p style={{ margin: '2px 0 0', fontSize: 13, opacity: 0.85 }}>Прогнозування цін на електроенергію — Іспанія</p>
        </div>
        <div style={{ fontSize: 13, opacity: 0.9 }}>
          Найкраща модель: <strong>TFT</strong> · MAE {tft?.MAE ?? '...'} EUR/MWh
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: 'white', borderBottom: '1px solid #e0e0e0', padding: '0 2rem', display: 'flex', gap: 0 }}>
        {[
          { key: 'forecast',    label: '📈 Прогноз' },
          { key: 'models',      label: '🏆 Моделі' },
          { key: 'explainability', label: '🔍 SHAP' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: '12px 20px', border: 'none', background: 'none', cursor: 'pointer',
            fontSize: 14, fontWeight: tab === t.key ? 600 : 400,
            color: tab === t.key ? '#1D9E75' : '#555',
            borderBottom: tab === t.key ? '2px solid #1D9E75' : '2px solid transparent',
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: '1.5rem 2rem' }}>
        {loading && <p style={{ color: '#888', textAlign: 'center', marginTop: 40 }}>Завантаження...</p>}

        {/* ── FORECAST TAB ── */}
        {!loading && tab === 'forecast' && forecast && (
          <div>
            {/* Metric cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
              <MetricCard label="MAE"  value={forecast.mae}  unit="EUR/MWh" color="#1D9E75" />
              <MetricCard label="RMSE" value={forecast.rmse} unit="EUR/MWh" color="#7F77DD" />
              <MetricCard label="MAPE" value={forecast.mape} unit="%"       color="#EF9F27" />
            </div>

            {/* Horizon selector */}
            <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 14, color: '#555' }}>Горизонт прогнозу:</span>
              {[24, 48, 72].map(h => (
                <button key={h} onClick={() => setHorizon(h)} style={{
                  padding: '6px 16px', borderRadius: 20, border: '1px solid',
                  borderColor: horizon === h ? '#1D9E75' : '#ddd',
                  background: horizon === h ? '#1D9E75' : 'white',
                  color: horizon === h ? 'white' : '#555',
                  cursor: 'pointer', fontSize: 13,
                }}>{h}г</button>
              ))}
            </div>

            {/* Chart */}
            <div style={{ background: 'white', borderRadius: 12, padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: 15, color: '#333' }}>
                Прогноз vs Факт — останні {horizon} годин
              </h3>
              <ForecastChart data={forecast.data} />
            </div>
          </div>
        )}

        {/* ── MODELS TAB ── */}
        {!loading && tab === 'models' && metrics && (
          <div>
            <div style={{ background: 'white', borderRadius: 12, padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: 20 }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: 15, color: '#333' }}>Порівняння моделей — MAE (EUR/MWh)</h3>
              <ModelCompareChart models={metrics.models} />
            </div>

            {/* Table */}
            <div style={{ background: 'white', borderRadius: 12, padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: 15 }}>Таблиця метрик</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #eee' }}>
                    {['Модель', 'MAE', 'RMSE', 'MAPE'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: '#555' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...metrics.models].sort((a,b) => a.MAE - b.MAE).map((m, i) => (
                    <tr key={m.model} style={{ background: i === 0 ? '#f0faf6' : 'white', borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '10px 12px', fontWeight: i === 0 ? 600 : 400, color: i === 0 ? '#1D9E75' : '#333' }}>
                        {i === 0 ? '🏆 ' : ''}{m.model}
                      </td>
                      <td style={{ padding: '10px 12px' }}>{m.MAE}</td>
                      <td style={{ padding: '10px 12px' }}>{m.RMSE}</td>
                      <td style={{ padding: '10px 12px' }}>{m.MAPE}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── SHAP TAB ── */}
        {!loading && tab === 'explainability' && shap && (
          <div style={{ background: 'white', borderRadius: 12, padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: 15 }}>SHAP — важливість ознак</h3>
            <p style={{ margin: '0 0 1.5rem', fontSize: 13, color: '#777' }}>
              Базове значення: {shap.base_value} EUR/MWh
            </p>
            <ShapBarChart features={shap.features.slice(0, 15)} />
          </div>
        )}
      </div>
    </div>
  )
}
