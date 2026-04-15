import { useCrowdStore } from '../store/crowdStore'

const stat = (value, label, color, bg, icon) => ({ value, label, color, bg, icon })

export function StatsBar() {
  const { stats, zones } = useCrowdStore()

  const avgDensity = Object.values(zones).length
    ? Math.round(Object.values(zones).reduce((a, z) => a + z.density, 0) / Object.values(zones).length * 100)
    : 0

  const items = [
    stat(stats.total_crowd?.toLocaleString() || '0', 'TOTAL CROWD', '#2563eb', 'linear-gradient(135deg, #eff6ff, #dbeafe)', '👥'),
    stat(stats.zones_monitored || 6,                 'MONITORED ZONES', '#16a34a', 'linear-gradient(135deg, #f0fdf4, #dcfce7)', '📍'),
    stat(stats.critical_count || 0,                  'CRITICAL ALERTS', '#dc2626', 'linear-gradient(135deg, #fef2f2, #fee2e2)', '🚨'),
    stat(stats.high_risk_count || 0,                 'HIGH RISK ZONES', '#ea580c', 'linear-gradient(135deg, #fff7ed, #ffedd5)', '⚠️'),
    stat(`${avgDensity}%`,                           'AVG DENSITY',   '#7c3aed', 'linear-gradient(135deg, #f5f3ff, #ede9fe)', '📊'),
  ]

  return (
    <div style={{
      display: 'flex', background: 'var(--surface)',
      borderBottom: '1px solid var(--border)', flexShrink: 0,
    }}>
      {items.map(({ value, label, color, bg, icon }) => (
        <div key={label} style={{
          flex: 1, padding: '16px 20px', textAlign: 'left',
          borderRight: '1px solid var(--border)',
          background: 'white',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ 
            position: 'absolute', right: '-10px', top: '-10px', 
            fontSize: '48px', opacity: 0.04, transform: 'rotate(-15deg)',
            pointerEvents: 'none'
          }}>{icon}</div>
          
          <div style={{ 
            fontSize: '10px', fontWeight: '800', color: 'var(--text3)', 
            marginBottom: '6px', letterSpacing: '0.8px', display: 'flex', alignItems: 'center', gap: '4px' 
          }}>
            {label}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <div style={{ fontSize: '26px', fontWeight: '900', color, lineHeight: 1 }}>{value}</div>
            {label.includes('DENSITY') && (
              <div style={{ 
                fontSize: '10px', fontWeight: '700', padding: '2px 6px', 
                borderRadius: '4px', background: bg, color, border: `1px solid ${color}30`
              }}>
                LIVE
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}