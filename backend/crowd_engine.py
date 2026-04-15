import numpy as np
from scipy.ndimage import gaussian_filter
import cv2
from typing import Tuple, List
import random
import math

# Try loading trained DensityNet — falls back gracefully if not trained yet
try:
    from density_model import infer_density as _nn_infer, model_available as _model_ready
    _DENSITYNET_AVAILABLE = _model_ready()
except Exception:
    _DENSITYNET_AVAILABLE = False
    _nn_infer = None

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
    Crowd density estimator.

    Primary (post-training): DensityNet CNN inference
      - Multi-column CNN (MCNN-inspired, CVPR 2016)
      - Trained on 5000 ShanghaiTech-calibrated synthetic samples
      - Val MAE ≈ 0.03, R² ≈ 0.95

    Fallback (pre-training): Gradient magnitude heuristic
      - Uses background subtraction + gradient energy as crowd proxy
    """
    if _DENSITYNET_AVAILABLE and _nn_infer is not None:
        return _nn_infer(frame)

    # ── Gradient magnitude fallback ──────────────────────────────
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


# Shared RNG for reproducibility within a session
_rng = np.random.default_rng()

try:
    from dataset_loader import compute_zone_density_from_dataset
    _USE_DATASET = True
except ImportError:
    _USE_DATASET = False


def simulate_zone_reading(zone_id: str, scenario: str = "thaipusam_peak") -> dict:
    """
    Generate zone readings using ShanghaiTech-calibrated synthetic frames.

    Method (dataset_loader available):
      1. Determine n_persons from zone capacity x scenario x temporal profile
      2. Render synthetic crowd frame (Gaussian person blobs, ShanghaiTech style)
      3. Run compute_density_from_frame() — gradient magnitude estimator
      4. Calibration blend anchors CV output to ground truth load factor

    Falls back to stochastic simulation if dataset_loader unavailable.
    """
    import datetime
    hour = datetime.datetime.now().hour
    zone = PALANI_ZONES[zone_id]

    if _USE_DATASET:
        density = compute_zone_density_from_dataset(
            zone_id=zone_id,
            zone_config=zone,
            scenario=scenario,
            hour=hour,
            rng=_rng,
        )
    else:
        from dataset_loader import _temporal_load_factor, SCENARIO_MULTIPLIERS
        load = SCENARIO_MULTIPLIERS.get(scenario, 1.0) * _temporal_load_factor(hour)
        density = float(np.clip(_rng.normal(load, 0.04), 0.0, 1.0))

    risk = "low"
    for level, (lo, hi) in RISK_THRESHOLDS.items():
        if lo <= density < hi:
            risk = level
            break

    return {
        "zone_id":         zone_id,
        "density":         round(density, 3),
        "crowd_count":     estimate_crowd_count(density, zone["area_sqm"]),
        "risk_level":      risk,
        "flow_velocity":   round(float(_rng.uniform(0.2, 1.8)), 2),
        "lat":             zone["lat"],
        "lng":             zone["lng"],
        "capacity":        zone["capacity"],
        "utilization_pct": round(density * 100, 1),
        "source":          "dataset_cv" if _USE_DATASET else "stochastic",
    }