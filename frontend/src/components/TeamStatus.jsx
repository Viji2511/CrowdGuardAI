import { useEffect, useState } from 'react'
import axios from 'axios'
import { useCrowdStore } from '../store/crowdStore'

const STATUS_STYLE = {
  available:  { color: '#16a34a', bg: '#f0fdf4', border: '#86efac', dot: '#16a34a' },
  dispatched: { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', dot: '#dc2626' },
  en_route:   { color: '#d97706', bg: '#fffbeb', border: '#fde68a', dot: '#d97706' },
  busy:       { color: '#ea580c', bg: '#fff7ed', border: '#fdba74', dot: '#ea580c' },
}

const SPEC_ICON = { stampede: '🏃', medical: '🏥', fire: '🔥', crowd: '👮', general: '⚙️' }

export function TeamStatus() {
  const [teams, setTeams] = useState([])
  const { dispatches } = useCrowdStore()

  // Poll API for baseline status
  useEffect(() => {
    const load = () => axios.get('/api/teams/').then(r => setTeams(r.data)).catch(() => {})
    load()
    const t = setInterval(load, 3000)
    return () => clearInterval(t)
  }, [])

  // Overlay WS dispatch statuses on top of polled data
  const teamsWithLiveStatus = teams.map(t => {
    const dispatch = dispatches.find(d => d.team?.id === t.id && d.status === 'dispatched')
    if (dispatch) {
      return {
        ...t,
        status: 'dispatched',
        dispatchZone: dispatch.incident?.zone_id,
        eta: dispatch.route?.duration_min ?? dispatch.eta_minutes,
        distance: dispatch.route?.distance_km,
      }
    }
    return t
  })

  const availableCount = teamsWithLiveStatus.filter(t => t.status === 'available').length

  return (
    <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text)' }}>🛡️ Response Teams</h2>
        <span style={{
          fontSize: '11px', fontWeight: '700',
          padding: '2px 8px', borderRadius: '99px',
          background: availableCount > 2 ? '#f0fdf4' : '#fef2f2',
          color:      availableCount > 2 ? '#16a34a' : '#dc2626',
          border:     `1px solid ${availableCount > 2 ? '#86efac' : '#fca5a5'}`,
        }}>
          {availableCount}/{teamsWithLiveStatus.length} available
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {teamsWithLiveStatus.map(t => {
          const s = STATUS_STYLE[t.status] || STATUS_STYLE.available
          const isDispatched = t.status === 'dispatched' || t.status === 'en_route'
          return (
            <div key={t.id} style={{
              padding: '8px 10px',
              background: isDispatched ? `${s.bg}` : 'var(--surface2)',
              border: `1px solid ${isDispatched ? s.border : 'var(--border)'}`,
              borderRadius: 'var(--radius-sm)',
              transition: 'all .3s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '15px' }}>{SPEC_ICON[t.specialization] || '⚙️'}</span>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text)' }}>{t.name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text3)', textTransform: 'capitalize' }}>
                      {t.specialization}
                      {t.dispatchZone && (
                        <span style={{ color: '#dc2626', marginLeft: '4px' }}>
                          → {t.dispatchZone?.replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{
                  padding: '3px 9px', borderRadius: '99px', fontSize: '10px', fontWeight: '700',
                  background: s.bg, color: s.color, border: `1px solid ${s.border}`,
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                  <span style={{
                    width: '6px', height: '6px', borderRadius: '50%', background: s.dot,
                    display: 'inline-block', flexShrink: 0,
                    animation: isDispatched ? 'statusPulse 1.4s infinite' : 'none',
                  }} />
                  {t.status === 'dispatched' ? 'EN-ROUTE' : t.status.toUpperCase()}
                </div>
              </div>
              {isDispatched && t.eta != null && (
                <div style={{
                  marginTop: '6px', paddingTop: '6px',
                  borderTop: '1px solid #fca5a5',
                  fontSize: '10px', color: '#374151',
                  display: 'flex', gap: '12px',
                }}>
                  <span>⏱ ETA <b style={{ color: '#16a34a' }}>{Number(t.eta).toFixed(0)} min</b></span>
                  {t.distance && <span>📍 {t.distance} km</span>}
                  <span style={{ color: '#2563eb', fontWeight: '600' }}>OSRM ✓</span>
                </div>
              )}
            </div>
          )
        })}
        {teams.length === 0 && (
          <div style={{ textAlign: 'center', padding: '12px', color: 'var(--text3)', fontSize: '12px' }}>Loading teams…</div>
        )}
      </div>

      <style>{`
        @keyframes statusPulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: .3; }
        }
      `}</style>
    </div>
  )
}