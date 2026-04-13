from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter()

@router.get("/zones")
def get_all_zones(db: Session = Depends(get_db)):
    from main import current_zone_data
    return current_zone_data

@router.get("/heatmap")
def get_heatmap(db: Session = Depends(get_db)):
    from main import current_zone_data
    from crowd_engine import generate_heatmap_data
    return {"points": generate_heatmap_data(current_zone_data)}

@router.get("/predictions")
def get_predictions():
    from main import density_history
    from crowd_engine import predict_risk_15min
    return {zone: predict_risk_15min(zone, hist) for zone, hist in density_history.items()}

@router.get("/stats")
def get_stats():
    from main import current_zone_data
    if not current_zone_data:
        return {}
    total_crowd = sum(z["crowd_count"] for z in current_zone_data.values())
    critical_zones = [z for z in current_zone_data.values() if z["risk_level"] == "critical"]
    high_zones = [z for z in current_zone_data.values() if z["risk_level"] == "high"]
    return {
        "total_crowd": total_crowd,
        "critical_count": len(critical_zones),
        "high_risk_count": len(high_zones),
        "zones_monitored": len(current_zone_data),
        "avg_density": round(sum(z["density"] for z in current_zone_data.values()) / len(current_zone_data), 3)
    }