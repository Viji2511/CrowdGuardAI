import { MapView } from './components/Map'
import { AlertPanel } from './components/AlertPanel'
import { NLPQuery } from './components/NLPQuery'
import { StatsBar } from './components/StatsBar'
import { TeamStatus } from './components/TeamStatus'
import { DronePanel } from './components/DronePanel'
import { IncidentCard } from './components/IncidentCard'
import { LostFound } from './components/LostFound'
import { PredictionChart } from './components/PredictionChart'
import { useWebSocket } from './hooks/useWebSocket'
import { useCrowdStore } from './store/crowdStore'
import { useState } from 'react'

const NAV_TABS = ['Map', 'Incidents', 'Lost & Found', 'Analytics']

export default function App() {
  const { setScenario } = useWebSocket()
  const { connected, scenario, alerts } = useCrowdStore()
  const [activeTab, setActiveTab] = useState('Map')
  const criticalCount = alerts.filter(a => a.severity === 'critical').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)' }}>

      {/* ── Top Navigation ── */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', height: '60px',
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)', flexShrink: 0, zIndex: 100,
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'var(--blue)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: 'white', fontWeight: '800', fontSize: '14px'
          }}>CG</div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text)' }}>CrowdGuard AI</div>
            <div style={{ fontSize: '11px', color: 'var(--text3)' }}>Thaipusam 2025 · Palani, Tamil Nadu</div>
          </div>
        </div>

        {/* Tabs */}
        <nav style={{ display: 'flex', gap: '2px', background: 'var(--surface2)', borderRadius: '10px', padding: '4px' }}>
          {NAV_TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: '6px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontSize: '13px', fontWeight: '600', transition: 'all .15s',
              background: activeTab === tab ? 'var(--surface)' : 'transparent',
              color: activeTab === tab ? 'var(--blue)' : 'var(--text2)',
              boxShadow: activeTab === tab ? 'var(--shadow-sm)' : 'none',
            }}>{tab}</button>
          ))}
        </nav>

        {/* Right controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {criticalCount > 0 && (
            <div style={{
              padding: '4px 12px', background: 'var(--red-light)', color: 'var(--red)',
              borderRadius: '99px', fontSize: '12px', fontWeight: '700',
              border: '1px solid #fca5a5', animation: 'pulse 1.5s infinite'
            }}>⚠ {criticalCount} CRITICAL</div>
          )}
          <select value={scenario} onChange={e => setScenario(e.target.value)} style={{
            fontSize: '12px', border: '1px solid var(--border)', borderRadius: '8px',
            padding: '6px 10px', background: 'var(--surface)', color: 'var(--text)',
            cursor: 'pointer', outline: 'none',
          }}>
            <option value="normal">Normal Flow</option>
            <option value="thaipusam_peak">Thaipusam Peak</option>
            <option value="critical_zone3">Critical — Zone 3</option>
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: connected ? 'var(--green)' : 'var(--red)' }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: connected ? 'var(--green)' : 'var(--red)',
              boxShadow: connected ? '0 0 0 3px #bbf7d0' : 'none',
            }} />
            {connected ? 'LIVE' : 'RECONNECTING'}
          </div>
        </div>
      </header>

      {/* ── Stats Bar ── */}
      <StatsBar />

      {/* ── Main Content ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {activeTab === 'Map' && (
          <>
            <div style={{ flex: 1, position: 'relative', minWidth: 0 }}>
              <MapView />
            </div>
            <div style={{
              width: '380px', flexShrink: 0, display: 'flex', flexDirection: 'column',
              borderLeft: '1px solid var(--border)', overflow: 'hidden', background: 'var(--bg)',
            }}>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0' }}>
                <AlertPanel />
                <TeamStatus />
                <NLPQuery />
                <DronePanel />
              </div>
            </div>
          </>
        )}

        {activeTab === 'Incidents' && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
            <IncidentCard />
          </div>
        )}

        {activeTab === 'Lost & Found' && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
            <LostFound />
          </div>
        )}

        {activeTab === 'Analytics' && (
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
            <PredictionChart />
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  )
}
