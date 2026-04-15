import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Circle, Popup, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useCrowdStore } from '../store/crowdStore'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const ZONE_LABELS = {
  north_gate:   'N Gate',
  main_temple:  'Main Temple',
  hill_steps:   'Hill Steps',
  east_street:  'East St',
  west_gate:    'W Gate',
  bus_stand:    'Bus Stand',
}

const RISK_COLORS = {
  low:      '#22c55e',
  moderate: '#eab308',
  high:     '#f97316',
  critical: '#ef4444',
}

function createZoneIcon(zone, label) {
  const color = RISK_COLORS[zone.risk_level] || '#94a3b8'
  const pct   = Math.round((zone.density || 0) * 100)
  const isCritical = zone.risk_level === 'critical'
  const html = `
    <div style="
      position:relative;
      font-family:Inter,sans-serif;
      text-align:center;
    ">
      ${isCritical ? `<div style="
        position:absolute; top:50%; left:50%;
        transform:translate(-50%,-50%);
        width:60px; height:60px;
        border-radius:50%;
        background:${color}33;
        border:2px solid ${color};
        animation:ringPulse 1.2s ease-out infinite;
      "></div>` : ''}
      <div style="
        position:relative;
        background:#1e293b;
        border:2px solid ${color};
        border-radius:8px;
        padding:4px 10px;
        white-space:nowrap;
        box-shadow:0 4px 12px rgba(0,0,0,0.3);
        min-width:70px;
      ">
        <div style="font-size:9px;font-weight:700;color:#94a3b8;letter-spacing:1px;text-transform:uppercase">${label}</div>
        <div style="font-size:16px;font-weight:900;color:white;line-height:1.2">${pct}%</div>
      </div>
      <div style="
        width:0;height:0;
        border-left:5px solid transparent;
        border-right:5px solid transparent;
        border-top:6px solid ${color};
        margin:0 auto;
      "></div>
    </div>
  `
  return L.divIcon({ html, className: '', iconAnchor: [42, 50], popupAnchor: [0, -50] })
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
        gradient: { 0.0: '#22c55e', 0.4: '#eab308', 0.6: '#f97316', 0.8: '#ef4444', 1.0: '#991b1b' }
      }).addTo(map)
    })
    return () => { if (heatRef.current) map.removeLayer(heatRef.current) }
  }, [points])
  return null
}

function ZoneMarkers({ zones }) {
  return Object.values(zones).map((zone) => {
    if (!zone.lat || !zone.lng) return null
    const label = ZONE_LABELS[zone.zone_id] || zone.zone_id
    const color  = RISK_COLORS[zone.risk_level] || '#94a3b8'
    const icon   = createZoneIcon(zone, label)
    return (
      <Marker key={zone.zone_id} position={[zone.lat, zone.lng]} icon={icon}>
        <Popup>
          <div style={{ fontFamily: 'Inter,sans-serif', minWidth: '180px' }}>
            <div style={{ fontWeight: '800', fontSize: '14px', marginBottom: '8px', color: '#1e293b', textTransform: 'capitalize' }}>
              {zone.zone_id.replace(/_/g, ' ')}
            </div>
            <div style={{ fontSize: '12px', color: '#475569', lineHeight: '2' }}>
              <div>🔢 Density: <b style={{ color }}>{(zone.density * 100).toFixed(0)}%</b></div>
              <div>👥 Crowd: <b>{zone.crowd_count?.toLocaleString()} persons</b></div>
              <div>🏟️ Capacity: <b>{zone.capacity}</b></div>
            </div>
            <div style={{
              marginTop: '10px', display: 'block', textAlign: 'center',
              padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: '800',
              background: `${color}20`, color, border: `1px solid ${color}40`,
            }}>
              {zone.risk_level?.toUpperCase()} RISK LEVEL
            </div>
          </div>
        </Popup>
      </Marker>
    )
  })
}

export function MapView() {
  const { zones, heatmap } = useCrowdStore()

  return (
    <>
      <style>{`
        @keyframes ringPulse {
          0%   { transform: translate(-50%,-50%) scale(1);   opacity: .9; }
          100% { transform: translate(-50%,-50%) scale(2.5); opacity: 0;  }
        }
        .leaflet-div-icon { background: transparent !important; border: none !important; }
      `}</style>
      <MapContainer
        center={[10.4525, 77.5210]}
        zoom={16}
        style={{ height: '100%', width: '100%', background: '#0f172a' }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
          maxZoom={19}
        />
        <HeatmapLayer points={heatmap} />
        <ZoneMarkers zones={zones} />
      </MapContainer>
    </>
  )
}
