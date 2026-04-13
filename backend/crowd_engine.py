import numpy as np
from scipy.ndimage import gaussian_filter
import cv2
from typing import Tuple, List
import random
import math

# Palani zone definitions (lat/lng bounding boxes)
PALANI_ZONES = {
    "north_gate": {"lat": 10.4558, "lng": 77.5240, "capacity": 500, "area_sqm": 800},
    "main_temple": {"lat": 10.4512, "lng": 77.5198, "capacity": 300, "area_sqm": 500},
    "hill_steps":  {"lat": 10.4490, "lng": 77.5185, "capacity": 200, "area_sqm": 300},
    "east_street":  {"lat": 10.4535, "lng": 77.5255, "capacity": 600, "area_sqm": 1000},
    "west_gate":    {"lat": 10.4548, "lng": 77.5170, "capacity": 400, "area_sqm": 700},
    "bus_stand":    {"lat": 10.4575, "lng": 77.5210, "capacity": 800, "area_sqm": 1200},
}

RISK_THRESHOLDS = {
    "low":      (0.0, 0.4),
    "moderate": (0.4, 0.65),
    "high":     (0.65, 0.85),
    "critical": (0.85, 1.0),
}

def compute_density_from_frame(frame: np.ndarray) -> float:
    """
    Lightweight density estimator using background subtraction + blob detection.
    In production: replace with CSRNet pretrained model.
    For demo: uses gradient magnitude as crowd proxy on ShanghaiTech frames.
    """
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    blurred = gaussian_filter(gray.astype(float), sigma=3)
    grad_x = np.gradient(blurred, axis=1)
    grad_y = np.gradient(blurred, axis=0)
    magnitude = np.sqrt(grad_x**2 + grad_y**2)
    normalized = np.clip(magnitude / magnitude.max(), 0, 1) if magnitude.max() > 0 else magnitude
    density_score = float(normalized.mean() * 3.5)
    return min(density_score, 1.0)

def estimate_crowd_count(density: float, area_sqm: float) -> int:
    """Joslin formula: density * area gives person count estimate."""
    persons_per_sqm = density * 5.0
    return int(persons_per_sqm * area_sqm)

def predict_risk_15min(zone_id: str, history: List[float]) -> dict:
    """
    Simple linear extrapolation on density history.
    In production: replace with LSTM trained on Thaipusam crowd data.
    """
    if len(history) < 3:
        return {"predicted_density": history[-1] if history else 0, "risk_level": "low", "confidence": 0.5}
    
    recent = history[-5:] if len(history) >= 5 else history
    trend = (recent[-1] - recent[0]) / len(recent)
    predicted = min(recent[-1] + (trend * 15), 1.0)
    predicted = max(predicted, 0.0)
    
    risk = "low"
    for level, (lo, hi) in RISK_THRESHOLDS.items():
        if lo <= predicted < hi:
            risk = level
            break
    
    return {
        "predicted_density": round(predicted, 3),
        "risk_level": risk,
        "minutes_ahead": 15,
        "confidence": min(0.6 + len(history) * 0.02, 0.92),
        "trend": "increasing" if trend > 0.01 else "stable" if trend > -0.01 else "decreasing"
    }

def generate_heatmap_data(readings: dict) -> List[dict]:
    """Convert zone readings to Leaflet.heat compatible format [lat, lng, intensity]."""
    points = []
    for zone_id, data in readings.items():
        zone = PALANI_ZONES.get(zone_id, {})
        if not zone:
            continue
        # Generate cluster of points around zone center for realistic heatmap
        for _ in range(20):
            jitter_lat = zone["lat"] + random.gauss(0, 0.0003)
            jitter_lng = zone["lng"] + random.gauss(0, 0.0003)
            points.append([jitter_lat, jitter_lng, data["density"]])
    return points

def simulate_zone_reading(zone_id: str, scenario: str = "thaipusam_peak") -> dict:
    """
    For demo: simulate realistic crowd data for Thaipusam peak hours.
    Scenario: 'thaipusam_peak' | 'normal' | 'critical_zone3'
    """
    base_densities = {
        "thaipusam_peak": {
            "north_gate": 0.72, "main_temple": 0.91, "hill_steps": 0.88,
            "east_street": 0.65, "west_gate": 0.45, "bus_stand": 0.78
        },
        "normal": {
            "north_gate": 0.25, "main_temple": 0.35, "hill_steps": 0.30,
            "east_street": 0.20, "west_gate": 0.15, "bus_stand": 0.40
        },
        "critical_zone3": {
            "north_gate": 0.60, "main_temple": 0.95, "hill_steps": 0.97,
            "east_street": 0.55, "west_gate": 0.40, "bus_stand": 0.70
        }
    }
    
    base = base_densities.get(scenario, base_densities["normal"])
    density = base.get(zone_id, 0.3) + random.gauss(0, 0.03)
    density = max(0.0, min(1.0, density))
    
    zone = PALANI_ZONES[zone_id]
    risk = "low"
    for level, (lo, hi) in RISK_THRESHOLDS.items():
        if lo <= density < hi:
            risk = level
            break
    
    return {
        "zone_id": zone_id,
        "density": round(density, 3),
        "crowd_count": estimate_crowd_count(density, zone["area_sqm"]),
        "risk_level": risk,
        "flow_velocity": round(random.uniform(0.2, 1.8), 2),
        "lat": zone["lat"],
        "lng": zone["lng"],
        "capacity": zone["capacity"],
        "utilization_pct": round((density / 1.0) * 100, 1)
    }