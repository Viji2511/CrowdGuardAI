import { useCrowdStore } from '../store/crowdStore'

export function StatsBar() {
  const { stats } = useCrowdStore()
  const items = [
    { label: 'Total Crowd', value: stats.total_crowd?.toLocaleString() || '0', color: 'text-blue-400' },
    { label: 'Zones Monitored', value: stats.zones_monitored || 6, color: 'text-gray-300' },
    { label: 'Critical Zones', value: stats.critical_count || 0, color: 'text-red-400' },
    { label: 'High Risk Zones', value: stats.high_risk_count || 0, color: 'text-orange-400' },
  ]
  return (
    <div className="flex bg-gray-900 border-b border-gray-800">
      {items.map(({ label, value, color }) => (
        <div key={label} className="flex-1 text-center py-3 border-r border-gray-800 last:border-0">
          <div className={`text-2xl font-bold ${color}`}>{value}</div>
          <div className="text-xs text-gray-500 mt-0.5">{label}</div>
        </div>
      ))}
    </div>
  )
}