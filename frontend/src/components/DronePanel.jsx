import { useState } from 'react'

const INITIAL_DRONES = [
  { id: 'D1', name: 'Drone Alpha', status: 'standby',    battery: 92, zone: 'north_gate' },
  { id: 'D2', name: 'Drone Beta',  status: 'patrolling', battery: 78, zone: 'main_temple' },
  { id: 'D3', name: 'Drone Gamma', status: 'standby',    battery: 65, zone: 'hill_steps' },
]

const STATUS = {
  standby:    { color: '#64748b', bg: '#f1f5f9', border: '#e2e8f0', label: 'Standby' },
  patrolling: { color: '#2563eb', bg: '#eff6ff', border: '#93c5fd', label: 'Patrolling' },
  dispatched: { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', label: 'Dispatched' },
  charging:   { color: '#16a34a', bg: '#f0fdf4', border: '#86efac', label: 'Charging' },
}

function BatteryBar({ pct }) {
  const color = pct > 50 ? '#16a34a' : pct > 20 ? '#d97706' : '#dc2626'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{ width: '48px', height: '6px', background: 'var(--border)', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '99px', transition: 'width .4s' }} />
      </div>
      <span style={{ fontSize: '10px', color: 'var(--text3)', width: '28px' }}>{pct}%</span>
    </div>
  )
}

export function DronePanel() {
  const [drones, setDrones] = useState(INITIAL_DRONES)

  const dispatch = (id) => {
    setDrones(prev => prev.map(d => d.id === id ? { ...d, status: d.status === 'dispatched' ? 'standby' : 'dispatched' } : d))
  }

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text)' }}>🚁 Drone Fleet</h2>
        <span style={{ fontSize: '11px', color: 'var(--text3)' }}>
          {drones.filter(d => d.status === 'patrolling').length} patrolling
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {drones.map(d => {
          const s = STATUS[d.status] || STATUS.standby
          return (
            <div key={d.id} style={{
              padding: '10px 12px', background: 'var(--surface2)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
              display: 'flex', alignItems: 'center', gap: '10px',
            }}>
              <span style={{ fontSize: '20px' }}>🚁</span>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text)' }}>{d.name}</span>
                  <span style={{
                    fontSize: '10px', fontWeight: '700', padding: '2px 7px',
                    borderRadius: '99px', background: s.bg, color: s.color, border: `1px solid ${s.border}`,
                  }}>{s.label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <BatteryBar pct={d.battery} />
                  <button onClick={() => dispatch(d.id)} style={{
                    fontSize: '10px', padding: '3px 9px',
                    background: d.status === 'dispatched' ? '#fef2f2' : 'var(--blue)',
                    color: d.status === 'dispatched' ? '#dc2626' : 'white',
                    border: d.status === 'dispatched' ? '1px solid #fca5a5' : 'none',
                    borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                    fontFamily: 'inherit', fontWeight: '600',
                  }}>
                    {d.status === 'dispatched' ? 'Recall' : 'Dispatch'}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}