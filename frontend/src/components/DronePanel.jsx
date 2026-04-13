export function DronePanel() {
  const drones = [
    { id: 'D1', name: 'Drone Alpha', status: 'standby', battery: 92 },
    { id: 'D2', name: 'Drone Beta',  status: 'patrolling', battery: 78 },
    { id: 'D3', name: 'Drone Gamma', status: 'standby', battery: 65 },
  ]
  const STATUS = { standby: 'text-gray-400', patrolling: 'text-blue-400', dispatched: 'text-red-400' }

  return (
    <div className="p-4">
      <h2 className="text-sm font-semibold text-gray-300 mb-3">Drone Fleet</h2>
      <div className="space-y-2">
        {drones.map(d => (
          <div key={d.id} className="flex items-center justify-between text-xs">
            <div>
              <span className="text-gray-300">{d.name}</span>
              <span className={`ml-2 ${STATUS[d.status]}`}>{d.status}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-16 bg-gray-800 rounded h-1.5">
                <div className="bg-green-500 h-1.5 rounded" style={{ width: `${d.battery}%` }} />
              </div>
              <span className="text-gray-500">{d.battery}%</span>
              <button className="px-2 py-0.5 bg-gray-700 hover:bg-gray-600 rounded text-gray-300">
                Dispatch
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}