import { useCrowdStore } from '../store/crowdStore'

const SEV = {
  critical: { bg: '#fef2f2', border: '#fca5a5', color: '#dc2626', dot: '#dc2626', label: 'CRITICAL' },
  high:     { bg: '#fff7ed', border: '#fdba74', color: '#ea580c', dot: '#ea580c', label: 'HIGH'     },
  moderate: { bg: '#fffbeb', border: '#fde68a', color: '#d97706', dot: '#d97706', label: 'MODERATE' },
}

function DispatchCard({ d }) {
  if (d.status !== 'dispatched') return null
  const team = d.team || {}
  const route = d.route || {}
  return (
    <div style={{
      background: 'linear-gradient(135deg,#eff6ff,#f0fdf4)',
      border: '1.5px solid #93c5fd', borderRadius: '8px',
      padding: '10px 12px', fontSize: '11px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontWeight: '800', color: '#1d4ed8', fontSize: '12px' }}>
          🚁 AUTO-DISPATCHED
        </span>
        <span style={{
          background: '#1d4ed8', color: 'white',
          padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: '700'
        }}>
          OSRM Route ✓
        </span>
      </div>
      <div style={{ color: '#1e40af', fontWeight: '700', marginBottom: '4px' }}>
        {team.name}
      </div>
      <div style={{ display: 'flex', gap: '12px', color: '#374151' }}>
        <span>⏱ ETA: <b style={{ color: '#16a34a' }}>{route.duration_min?.toFixed(0) ?? d.eta_minutes?.toFixed(0)} min</b></span>
        <span>📍 {route.distance_km} km</span>
      </div>
      {d.prediction_note && (
        <div style={{
          marginTop: '6px', padding: '4px 8px',
          background: '#fef9c3', border: '1px solid #fde047',
          borderRadius: '6px', color: '#854d0e', fontSize: '10px', fontWeight: '600'
        }}>
          🔮 {d.prediction_note}
        </div>
      )}
    </div>
  )
}

export function AlertPanel() {
  const { alerts, dispatches } = useCrowdStore()

  return (
    <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text)' }}>🚨 Live Alerts</h2>
        <span style={{
          background: alerts.length ? '#fef2f2' : '#f0fdf4',
          color: alerts.length ? '#dc2626' : '#16a34a',
          fontSize: '11px', fontWeight: '700',
          padding: '2px 8px', borderRadius: '99px',
          border: `1px solid ${alerts.length ? '#fca5a5' : '#86efac'}`,
        }}>{alerts.length} active</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '260px', overflowY: 'auto' }}>
        {alerts.length === 0 && dispatches.filter(d => d.status === 'dispatched').length === 0 && (
          <div style={{ textAlign: 'center', padding: '16px 0', color: 'var(--text3)', fontSize: '12px' }}>
            ✅ All zones nominal
          </div>
        )}

        {/* Dispatch cards first — most urgent */}
        {dispatches.filter(d => d.status === 'dispatched').map((d, i) => (
          <DispatchCard key={`d-${i}`} d={d} />
        ))}

        {/* Zone alerts */}
        {alerts.map((alert, i) => {
          const s = SEV[alert.severity] || { bg: 'var(--surface2)', border: 'var(--border)', color: 'var(--text2)', dot: '#94a3b8', label: 'INFO' }
          return (
            <div key={i} style={{
              background: s.bg, border: `1px solid ${s.border}`,
              borderRadius: 'var(--radius-sm)', padding: '8px 10px',
              display: 'flex', gap: '8px', alignItems: 'flex-start',
            }}>
              <div style={{
                width: '6px', height: '6px', borderRadius: '50%',
                background: s.dot, marginTop: '5px', flexShrink: 0,
                animation: alert.severity === 'critical' ? 'alertPulse 1.2s infinite' : 'none',
              }} />
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '10px', fontWeight: '700', color: s.color, marginRight: '6px' }}>{s.label}</span>
                <span style={{ fontSize: '11px', color: '#374151' }}>{alert.message}</span>
                {alert.severity === 'critical' && (
                  <div style={{ marginTop: '4px', fontSize: '10px', color: '#7c3aed', fontWeight: '600' }}>
                    🔮 Stampede risk predicted 15 min ahead · Auto-dispatch triggered
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <style>{`
        @keyframes alertPulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 #dc262660; }
          50%       { opacity: .6; box-shadow: 0 0 0 5px #dc262600; }
        }
      `}</style>
    </div>
  )
}
