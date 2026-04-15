import { useState, useEffect } from 'react'
import axios from 'axios'

const ZONES = ['north_gate', 'main_temple', 'hill_steps', 'east_street', 'west_gate', 'bus_stand']

const inputStyle = {
  width: '100%', padding: '8px 10px', fontSize: '12px',
  border: '1px solid var(--border2)', borderRadius: 'var(--radius-sm)',
  outline: 'none', fontFamily: 'inherit', color: 'var(--text)', background: 'var(--surface)',
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text2)', display: 'block', marginBottom: '4px' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

export function LostFound() {
  const [reports, setReports] = useState([])
  const [creating, setCreating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', age: '', description: '', last_seen_zone: ZONES[0], contact: '' })

  const load = () => axios.get('/api/lost-found/').then(r => setReports(r.data)).catch(() => {})

  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t) }, [])

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await axios.post('/api/lost-found/report', { ...form, age: parseInt(form.age) || null })
      setForm({ name: '', age: '', description: '', last_seen_zone: ZONES[0], contact: '' })
      setCreating(false)
      load()
    } catch { }
    setLoading(false)
  }

  const markFound = async (id) => {
    await axios.put(`/api/lost-found/${id}/found`).catch(() => {})
    load()
  }

  const searching = reports.filter(r => r.status === 'searching')
  const found     = reports.filter(r => r.status === 'found')

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text)' }}>🔍 Lost & Found</h2>
          <p style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '2px' }}>
            Report and locate missing persons across festival zones
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#dc2626', fontWeight: '600', background: '#fef2f2', border: '1px solid #fca5a5', padding: '4px 12px', borderRadius: '99px' }}>
            {searching.length} searching
          </span>
          <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: '600', background: '#f0fdf4', border: '1px solid #86efac', padding: '4px 12px', borderRadius: '99px' }}>
            {found.length} found
          </span>
          <button onClick={() => setCreating(!creating)} style={{
            padding: '9px 18px', background: creating ? 'var(--surface2)' : 'var(--blue)',
            color: creating ? 'var(--text2)' : 'white',
            border: creating ? '1px solid var(--border2)' : 'none',
            borderRadius: 'var(--radius)', cursor: 'pointer',
            fontSize: '13px', fontWeight: '600', fontFamily: 'inherit',
          }}>
            {creating ? '✕ Cancel' : '+ Report Missing'}
          </button>
        </div>
      </div>

      {/* Report form */}
      {creating && (
        <form onSubmit={submit} style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '20px', marginBottom: '20px',
          boxShadow: 'var(--shadow)',
        }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '14px' }}>Missing Person Report</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Field label="Full Name *">
              <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Enter name" style={inputStyle} />
            </Field>
            <Field label="Age">
              <input type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                placeholder="Age" style={inputStyle} min="0" max="120" />
            </Field>
            <Field label="Last Seen Zone *">
              <select required value={form.last_seen_zone} onChange={e => setForm(f => ({ ...f, last_seen_zone: e.target.value }))} style={inputStyle}>
                {ZONES.map(z => (
                  <option key={z} value={z}>{z.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                ))}
              </select>
            </Field>
            <Field label="Contact Number *">
              <input required value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))}
                placeholder="+91 00000 00000" style={inputStyle} />
            </Field>
            <Field label="Description">
              <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Clothing colour, height, etc." style={{ ...inputStyle, gridColumn: '1 / -1' }} />
            </Field>
          </div>
          <button type="submit" disabled={loading} style={{
            marginTop: '14px', padding: '9px 20px',
            background: 'var(--blue)', color: 'white', border: 'none',
            borderRadius: 'var(--radius-sm)', cursor: 'pointer',
            fontSize: '13px', fontWeight: '600', fontFamily: 'inherit',
            opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Submitting…' : '📋 Submit Report'}
          </button>
        </form>
      )}

      {/* Reports grid */}
      {reports.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '48px', background: 'var(--surface)',
          border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
          color: 'var(--text3)', fontSize: '13px',
        }}>
          No reports filed yet
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
          {reports.map(r => (
            <div key={r.id} style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '16px',
              boxShadow: 'var(--shadow-sm)',
              borderLeft: `4px solid ${r.status === 'found' ? '#16a34a' : '#dc2626'}`,
              opacity: r.status === 'found' ? 0.75 : 1,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text)' }}>
                    {r.status === 'found' ? '✅ ' : '🔍 '}{r.name}
                    {r.age && <span style={{ fontWeight: '400', color: 'var(--text3)', fontSize: '12px' }}>, {r.age} yrs</span>}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '2px' }}>ID #{r.id}</div>
                </div>
                <span style={{
                  fontSize: '10px', fontWeight: '700', padding: '3px 9px', borderRadius: '99px',
                  background: r.status === 'found' ? '#f0fdf4' : '#fef2f2',
                  color: r.status === 'found' ? '#16a34a' : '#dc2626',
                  border: `1px solid ${r.status === 'found' ? '#86efac' : '#fca5a5'}`,
                }}>
                  {r.status === 'found' ? 'FOUND' : 'SEARCHING'}
                </span>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--text2)', lineHeight: '1.7' }}>
                <div>📍 Last seen: <b>{r.last_seen_zone?.replace(/_/g, ' ')}</b></div>
                <div>📞 Contact: <b>{r.contact}</b></div>
                {r.description && <div>📝 {r.description}</div>}
                <div style={{ color: 'var(--text3)', fontSize: '11px', marginTop: '4px' }}>
                  Reported: {new Date(r.reported_at).toLocaleTimeString()}
                </div>
              </div>

              {r.status === 'searching' && (
                <button onClick={() => markFound(r.id)} style={{
                  marginTop: '10px', padding: '6px 14px', width: '100%',
                  background: '#f0fdf4', color: '#16a34a',
                  border: '1px solid #86efac', borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'inherit',
                }}>
                  ✓ Mark as Found
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
