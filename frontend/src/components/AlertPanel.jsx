import { useCrowdStore } from '../store/crowdStore'

const SEV_STYLES = {
  critical: 'bg-red-900/50 border-red-600 text-red-300',
  high: 'bg-orange-900/50 border-orange-600 text-orange-300',
  moderate: 'bg-yellow-900/50 border-yellow-600 text-yellow-300',
}

export function AlertPanel() {
  const { alerts, dispatches } = useCrowdStore()

  return (
    <div className="p-4 border-b border-gray-800">
      <h2 className="text-sm font-semibold text-gray-300 mb-3">Live Alerts & Dispatches</h2>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {alerts.length === 0 && (
          <div className="text-xs text-gray-500 text-center py-4">All zones nominal</div>
        )}
        {alerts.map((alert, i) => (
          <div key={i} className={`text-xs p-2 rounded border ${SEV_STYLES[alert.severity] || 'bg-gray-800 border-gray-700'}`}>
            {alert.message}
          </div>
        ))}
        {dispatches.map((d, i) => d.status === 'dispatched' && (
          <div key={`d-${i}`} className="text-xs p-2 rounded border bg-blue-900/50 border-blue-600 text-blue-300">
            🚨 {d.message}
          </div>
        ))}
      </div>
    </div>
  )
}