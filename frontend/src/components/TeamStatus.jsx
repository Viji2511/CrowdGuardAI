import { useCrowdStore } from '../store/crowdStore'
import { useEffect, useState } from 'react'
import axios from 'axios'

const STATUS_COLORS = { available: 'text-green-400', dispatched: 'text-red-400', en_route: 'text-yellow-400' }

export function TeamStatus() {
  const [teams, setTeams] = useState([])

  useEffect(() => {
    const fetch = () => axios.get('/api/teams/').then(r => setTeams(r.data)).catch(() => {})
    fetch()
    const t = setInterval(fetch, 3000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="p-4 border-b border-gray-800">
      <h2 className="text-sm font-semibold text-gray-300 mb-3">Response Teams</h2>
      <div className="space-y-1">
        {teams.map(t => (
          <div key={t.id} className="flex items-center justify-between text-xs py-1">
            <span className="text-gray-300">{t.name}</span>
            <span className={STATUS_COLORS[t.status] || 'text-gray-400'}>{t.status.toUpperCase()}</span>
          </div>
        ))}
      </div>
    </div>
  )
}