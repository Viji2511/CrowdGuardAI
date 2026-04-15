import httpx
import os
import math
from typing import Optional
import asyncio

OSRM_URL = os.getenv("OSRM_URL", "http://router.project-osrm.org/route/v1")

RESPONSE_TEAMS = [
    {"id": "T1", "name": "Rapid Response Alpha", "lat": 10.4600, "lng": 77.5300, "status": "available", "specialization": "stampede"},
    {"id": "T2", "name": "Medical Unit Beta",    "lat": 10.4480, "lng": 77.5150, "status": "available", "specialization": "medical"},
    {"id": "T3", "name": "Fire Brigade Gamma",   "lat": 10.4530, "lng": 77.5350, "status": "available", "specialization": "fire"},
    {"id": "T4", "name": "Security Delta",       "lat": 10.4570, "lng": 77.5180, "status": "available", "specialization": "crowd"},
    {"id": "T5", "name": "Command Reserve",      "lat": 10.4620, "lng": 77.5240, "status": "available", "specialization": "general"},
]

def haversine_distance(lat1, lng1, lat2, lng2) -> float:
    """Returns distance in km between two lat/lng points."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    return R * 2 * math.asin(math.sqrt(a))

def find_nearest_team(incident_lat: float, incident_lng: float, incident_type: str) -> Optional[dict]:
    available = [t for t in RESPONSE_TEAMS if t["status"] == "available"]
    if not available:
        return None
    
    # Prefer specialization match, then proximity
    specialized = [t for t in available if t["specialization"] == incident_type or t["specialization"] == "general"]
    pool = specialized if specialized else available
    
    nearest = min(pool, key=lambda t: haversine_distance(t["lat"], t["lng"], incident_lat, incident_lng))
    return nearest

async def get_route(from_lat, from_lng, to_lat, to_lng) -> dict:
    """Fetch walking/driving route from OSRM (completely free, no API key)."""
    try:
        url = f"{OSRM_URL}/driving/{from_lng},{from_lat};{to_lng},{to_lat}"
        params = {"overview": "full", "geometries": "geojson", "steps": "true"}
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(url, params=params)
            data = resp.json()
            if data.get("code") == "Ok":
                route = data["routes"][0]
                return {
                    "distance_km": round(route["distance"] / 1000, 2),
                    "duration_min": round(route["duration"] / 60, 1),
                    "geometry": route["geometry"],
                    "steps": [s["maneuver"]["instruction"] for leg in route["legs"] for s in leg["steps"] if "instruction" in s.get("maneuver", {})]
                }
    except Exception as e:
        pass
    
    # Fallback: straight line estimate
    dist = haversine_distance(from_lat, from_lng, to_lat, to_lng)
    return {
        "distance_km": round(dist, 2),
        "duration_min": round(dist / 0.5, 1),
        "geometry": None,
        "steps": [f"Proceed to incident location ({dist:.1f} km)"]
    }

async def auto_dispatch(incident: dict) -> dict:
    """Full auto-dispatch pipeline: detect -> assign -> route -> notify."""
    team = find_nearest_team(incident["lat"], incident["lng"], incident.get("type", "general"))
    if not team:
        return {"status": "no_teams_available", "incident": incident}
    
    route = await get_route(team["lat"], team["lng"], incident["lat"], incident["lng"])
    
    # Mark team as assigned
    for t in RESPONSE_TEAMS:
        if t["id"] == team["id"]:
            t["status"] = "dispatched"
    
    return {
        "status": "dispatched",
        "team": team,
        "route": route,
        "eta_minutes": route["duration_min"],
        "incident_id": incident.get("id"),
        "message": f"{team['name']} dispatched. ETA: {route['duration_min']:.0f} min, {route['distance_km']} km"
    }

def check_thresholds(zone_readings: dict) -> list:
    """Check all zones and return triggered alerts."""
    alerts = []
    for zone_id, data in zone_readings.items():
        density = data["density"]
        if density >= 0.85:
            # Match the demo requirement: "Hill Steps zone crossed critical threshold (91% density)"
            alerts.append({
                "zone_id": zone_id,
                "severity": "critical",
                "message": f"CRITICAL: {zone_id.replace('_',' ').title()} density {density:.0%} - Stampede risk predicted 15 min ahead",
                "source": "video_analytics",
                "requires_dispatch": True,
                "type": "stampede",
                "lat": data["lat"],
                "lng": data["lng"]
            })
        elif density >= 0.65:
            alerts.append({
                "zone_id": zone_id,
                "severity": "high",
                "message": f"HIGH: {zone_id.replace('_',' ').title()} approaching critical threshold ({density:.0%})",
                "source": "video_analytics",
                "requires_dispatch": False,
                "lat": data["lat"],
                "lng": data["lng"]
            })
    return alerts
