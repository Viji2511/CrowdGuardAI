import { useEffect } from 'react'
import { MapView } from './components/Map'
import { AlertPanel } from './components/AlertPanel'
import { NLPQuery } from './components/NLPQuery'
import { StatsBar } from './components/StatsBar'
import { TeamStatus } from './components/TeamStatus'
import { DronePanel } from './components/DronePanel'
import { useWebSocket } from './hooks/useWebSocket'
import { useCrowdStore } from './store/crowdStore'

export default function App() {
  const { setScenario } = useWebSocket()
  const { connected, scenario, stats, alerts } = useCrowdStore()

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm">CG</div>
          <div>
            <h1 className="font-semibold text-white text-sm">CrowdGuard AI</h1>
            <p className="text-xs text-gray-400">Thaipusam 2025 — Palani, Tamil Nadu</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 text-xs ${connected ? 'text-green-400' : 'text-red-400'}`}>
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}/>
            {connected ? 'LIVE' : 'RECONNECTING'}
          </div>
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 rounded px-2 py-1 text-white"
          >
            <option value="normal">Normal Flow</option>
            <option value="thaipusam_peak">Thaipusam Peak</option>
            <option value="critical_zone3">Critical — Zone 3</option>
          </select>
          {alerts.some(a => a.severity === 'critical') && (
            <div className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full animate-pulse">
              ⚠ CRITICAL ALERT
            </div>
          )}
        </div>
      </header>

      <StatsBar />

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Map */}
        <div className="flex-1 relative">
          <MapView />
        </div>

        {/* Right sidebar */}
        <div className="w-96 flex flex-col border-l border-gray-800 overflow-y-auto">
          <AlertPanel />
          <TeamStatus />
          <NLPQuery />
          <DronePanel />
        </div>
      </div>
    </div>
  )
}