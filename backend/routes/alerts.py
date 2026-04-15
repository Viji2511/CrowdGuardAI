from fastapi import APIRouter, Depends
from supabase import Client
from database import get_db
from alert_engine import check_thresholds

router = APIRouter()


@router.get("/dashboard")
def get_alerts(db: Client = Depends(get_db)):
    from main import current_zone_data
    live = check_thresholds(current_zone_data)
    return {"live": live, "count": len(live)}


@router.post("/{alert_id}/acknowledge")
def acknowledge(alert_id: int, db: Client = Depends(get_db)):
    db.table("alerts").update({"acknowledged": True}).eq("id", alert_id).execute()
    return {"status": "acknowledged"}