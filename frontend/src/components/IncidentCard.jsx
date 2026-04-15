import { useState, useEffect } from 'react'
import axios from 'axios'

const ZONES = ['north_gate', 'main_temple', 'hill_steps', 'east_street', 'west_gate', 'bus_stand']

const SEV_OPT = { critical: { color: '#dc2626', bg: '#fef2f2' }, high: { color: '#ea580c', bg: '#fff7ed' }, moderate: { color: '#d97706', bg: '#fffbeb' } }
const STATUS_OPT = { created: '#64748b', assigned: '#2563eb', resolved: '#16a34a' }

function Field({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text2)', display: 'block', marginBottom: '4px' }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '8px 10px', fontSize: '12px',
  border: '1px solid var(--border2)', borderRadius: 'var(--radius-sm)',
  outline: 'none', fontFamily: 'inherit', color: 'var(--text)', background: 'var(--surface)',
}

export function IncidentCard() {
  const [incidents, setIncidents] = useState([])
  const [form, setForm] = useState({ zone_id: ZONES[0], type: 'stampede', severity: 'high', lat: '10.4512', lng: '77.5198' })
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)

  const load = () => axios.get('/api/incidents/active').then(r => setIncidents(r.data)).catch(() => {})

  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t) }, [])

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await axios.post('/api/incidents/create', { ...form, lat: parseFloat(form.lat), lng: parseFloat(form.lng) })
      setCreating(false)
      load()
    } catch { }
    setLoading(false)
  }

  const resolve = async (id) => {
    await axios.put(`/api/incidents/${id}/status`, { status: 'resolved' }).catch(() => {})
    load()
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text)' }}>⚡ Incident Management</h2>
          <p style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '2px' }}>Create and track active incidents across all zones</p>
        </div>
        <button onClick={() => setCreating(!creating)} style={{
          padding: '9px 18px', background: creating ? 'var(--surface2)' : 'var(--blue)', color: creating ? 'var(--text2)' : 'white',
          border: creating ? '1px solid var(--border2)' : 'none', borderRadius: 'var(--radius)',
          cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'inherit',
        }}>
          {creating ? '✕ Cancel' : '+ New Incident'}
        </button>
      </div>

      {/* Create form */}
      {creating && (
        <form onSubmit={submit} style={{
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
          padding: '20px', marginBottom: '20px', boxShadow: 'var(--shadow)',
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px', color: 'var(--text)' }}>Create Incident</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Field label="Zone">
              <select value={form.zone_id} onChange={e => setForm(f => ({ ...f, zone_id: e.target.value }))} style={inputStyle}>
                {ZONES.map(z => <option key={z} value={z}>{z.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
              </select>
            </Field>
            <Field label="Type">
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={inputStyle}>
                {['stampede', 'medical', 'fire', 'crowd', 'general'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Severity">
              <select value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))} style={inputStyle}>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="moderate">Moderate</option>
              </select>
            </Field>
            <Field label="Lat / Lng">
              <div style={{ display: 'flex', gap: '6px' }}>
                <input value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} style={{ ...inputStyle, width: '50%' }} placeholder="Lat" />
                <input value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} style={{ ...inputStyle, width: '50%' }} placeholder="Lng" />
              </div>
            </Field>
          </div>
          <button type="submit" disabled={loading} style={{
            marginTop: '14px', padding: '9px 20px', background: 'var(--blue)', color: 'white',
            border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
            fontSize: '13px', fontWeight: '600', fontFamily: 'inherit', opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Dispatching…' : '🚀 Create & Auto-Dispatch'}
          </button>
        </form>
      )}

      {/* Active incidents list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {incidents.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '48px 24px', background: 'var(--surface)',
            border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', color: 'var(--text3)', fontSize: '13px',
          }}>
            ✅ No active incidents
          </div>
        )}
        {incidents.map(inc => {
          const s = SEV_OPT[inc.severity] || { color: '#64748b', bg: '#f8fafc' }
          return (
            <div key={inc.id} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '16px',
              boxShadow: 'var(--shadow-sm)',
              borderLeft: `4px solid ${s.color}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text)' }}>
                    #{inc.id} — {inc.zone_id?.replace(/_/g, ' ')}
                  </span>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                    <span style={{
                      fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px',
                      background: s.bg, color: s.color,
                    }}>{inc.severity?.toUpperCase()}</span>
                    <span style={{
                      fontSize: '10px', fontWeight: '600', padding: '2px 8px', borderRadius: '99px',
                      background: '#f1f5f9', color: STATUS_OPT[inc.status] || '#64748b',
                    }}>{inc.status?.toUpperCase()}</span>
                  </div>
                </div>
                {inc.status !== 'resolved' && (
                  <button onClick={() => resolve(inc.id)} style={{
                    padding: '5px 12px', background: '#f0fdf4', color: '#16a34a',
                    border: '1px solid #86efac', borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer', fontSize: '11px', fontWeight: '600', fontFamily: 'inherit',
                  }}>✓ Resolve</button>
                )}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text2)', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <span>📍 {inc.lat?.toFixed(4)}, {inc.lng?.toFixed(4)}</span>
                <span>🏷️ {inc.type}</span>
                {inc.assigned_team && <span>🛡️ {inc.assigned_team}</span>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
