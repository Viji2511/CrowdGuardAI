from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter()

@router.get("/dashboard")
def get_alerts(db: Session = Depends(get_db)):
    from main import current_zone_data
    from alert_engine import check_thresholds
    live = check_thresholds(current_zone_data)
    return {"live": live, "count": len(live)}

@router.post("/{alert_id}/acknowledge")
def acknowledge(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if alert:
        alert.acknowledged = True
        db.commit()
    return {"status": "acknowledged"}