import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useCrowdStore } from '../store/crowdStore'

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const RISK_COLORS = {
  low: '#22c55e',
  moderate: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444'
}

function HeatmapLayer({ points }) {
  const map = useMap()
  const heatRef = useRef(null)

  useEffect(() => {
    if (!points?.length) return
    import('leaflet.heat').then(() => {
      if (heatRef.current) map.removeLayer(heatRef.current)
      heatRef.current = L.heatLayer(points, {
        radius: 35, blur: 25, maxZoom: 17,
        gradient: { 0.4: '#22c55e', 0.65: '#f59e0b', 0.85: '#f97316', 1.0: '#ef4444' }
      }).addTo(map)
    })
    return () => { if (heatRef.current) map.removeLayer(heatRef.current) }
  }, [points])

  return null
}

export function MapView() {
  const { zones, heatmap } = useCrowdStore()

  return (
    <MapContainer
      center={[10.4525, 77.5210]}
      zoom={16}
      style={{ height: '100%', width: '100%', background: '#1a1a2e' }}
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='CartoDB'
      />
      <HeatmapLayer points={heatmap} />
      {Object.values(zones).map((zone) => (
        <Circle
          key={zone.zone_id}
          center={[zone.lat, zone.lng]}
          radius={80}
          pathOptions={{
            color: RISK_COLORS[zone.risk_level] || '#gray',
            fillColor: RISK_COLORS[zone.risk_level],
            fillOpacity: 0.35,
            weight: 2
          }}
        >
          <Popup>
            <div className="text-sm">
              <strong>{zone.zone_id.replace(/_/g, ' ').toUpperCase()}</strong><br />
              Density: {(zone.density * 100).toFixed(0)}%<br />
              Crowd: {zone.crowd_count} persons<br />
              Risk: <span style={{ color: RISK_COLORS[zone.risk_level], fontWeight: 'bold' }}>{zone.risk_level.toUpperCase()}</span>
            </div>
          </Popup>
        </Circle>
      ))}
    </MapContainer>
  )
}