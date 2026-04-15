import { useCrowdStore } from '../store/crowdStore'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts'

const ZONE_COLORS = {
  north_gate:  '#2563eb',
  main_temple: '#dc2626',
  hill_steps:  '#ea580c',
  east_street: '#16a34a',
  west_gate:   '#7c3aed',
  bus_stand:   '#0891b2',
}

const ZONE_LABELS = {
  north_gate:  'North Gate',
  main_temple: 'Main Temple',
  hill_steps:  'Hill Steps',
  east_street: 'East Street',
  west_gate:   'West Gate',
  bus_stand:   'Bus Stand',
}

function RiskBadge({ level }) {
  const styles = {
    critical: { bg: '#fef2f2', color: '#dc2626', border: '#fca5a5' },
    high:     { bg: '#fff7ed', color: '#ea580c', border: '#fdba74' },
    moderate: { bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
    low:      { bg: '#f0fdf4', color: '#16a34a', border: '#86efac' },
  }
  const s = styles[level] || styles.low
  return (
    <span style={{
      fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px',
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>{level?.toUpperCase()}</span>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'white', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '10px 14px',
      boxShadow: 'var(--shadow-lg)', fontSize: '12px',
    }}>
      <p style={{ fontWeight: '700', marginBottom: '6px', color: 'var(--text)' }}>Predicted Density</p>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color, marginBottom: '2px' }}>
          {ZONE_LABELS[p.dataKey] || p.dataKey}: <b>{(p.value * 100).toFixed(0)}%</b>
        </div>
      ))}
    </div>
  )
}

export function PredictionChart() {
  const { predictions, zones } = useCrowdStore()
  const zoneList = Object.keys(ZONE_LABELS)

  // Build chart data: current + predicted
  const chartData = [
    {
      name: 'Now',
      ...Object.fromEntries(zoneList.map(z => [z, zones[z]?.density || 0]))
    },
    {
      name: '+5 min',
      ...Object.fromEntries(zoneList.map(z => {
        const p = predictions[z]
        const cur = zones[z]?.density || 0
        const pred = p?.predicted_density || cur
        return [z, +(cur + (pred - cur) * 0.33).toFixed(3)]
      }))
    },
    {
      name: '+10 min',
      ...Object.fromEntries(zoneList.map(z => {
        const p = predictions[z]
        const cur = zones[z]?.density || 0
        const pred = p?.predicted_density || cur
        return [z, +(cur + (pred - cur) * 0.66).toFixed(3)]
      }))
    },
    {
      name: '+15 min',
      ...Object.fromEntries(zoneList.map(z => [z, predictions[z]?.predicted_density || zones[z]?.density || 0]))
    },
  ]

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text)' }}>📊 Predictive Analytics</h2>
        <p style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '2px' }}>
          15-minute crowd density forecast across all zones using linear trend extrapolation
        </p>
      </div>

      {/* Prediction cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px', marginBottom: '28px' }}>
        {zoneList.map(zone => {
          const pred = predictions[zone]
          const cur  = zones[zone]
          if (!pred && !cur) return null
          const trend = pred?.trend || 'stable'
          const trendIcon = trend === 'increasing' ? '📈' : trend === 'decreasing' ? '📉' : '➡️'
          const trendColor = trend === 'increasing' ? '#dc2626' : trend === 'decreasing' ? '#16a34a' : '#64748b'
          return (
            <div key={zone} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '16px',
              boxShadow: 'var(--shadow-sm)',
              borderTop: `3px solid ${ZONE_COLORS[zone]}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text)' }}>
                  {ZONE_LABELS[zone]}
                </div>
                <span style={{ fontSize: '18px' }}>{trendIcon}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text3)', marginBottom: '2px' }}>Now</div>
                  <div style={{ fontSize: '22px', fontWeight: '800', color: ZONE_COLORS[zone] }}>
                    {((cur?.density || 0) * 100).toFixed(0)}%
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text3)', marginBottom: '2px' }}>+15 min</div>
                  <div style={{ fontSize: '22px', fontWeight: '800', color: trendColor }}>
                    {((pred?.predicted_density || cur?.density || 0) * 100).toFixed(0)}%
                  </div>
                </div>
              </div>
              <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <RiskBadge level={pred?.risk_level || cur?.risk_level} />
                <span style={{ fontSize: '10px', color: 'var(--text3)' }}>
                  {((pred?.confidence || 0.5) * 100).toFixed(0)}% confidence
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Line chart */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '20px',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--text)' }}>
          Density Forecast — All Zones
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData} margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} domain={[0, 1]} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={v => <span style={{ fontSize: '11px', color: 'var(--text2)' }}>{ZONE_LABELS[v] || v}</span>} />
            <ReferenceLine y={0.85} stroke="#dc2626" strokeDasharray="4 2" label={{ value: 'Critical', fill: '#dc2626', fontSize: 10 }} />
            <ReferenceLine y={0.65} stroke="#ea580c" strokeDasharray="4 2" label={{ value: 'High', fill: '#ea580c', fontSize: 10 }} />
            {zoneList.map(zone => (
              <Line
                key={zone} type="monotone" dataKey={zone}
                stroke={ZONE_COLORS[zone]} strokeWidth={2.5}
                dot={{ r: 4, fill: ZONE_COLORS[zone], strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
