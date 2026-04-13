from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models
from alert_engine import auto_dispatch
import asyncio

router = APIRouter()

@router.get("/active")
def get_active(db: Session = Depends(get_db)):
    return db.query(models.Incident).filter(models.Incident.status != "resolved").all()

@router.post("/create")
async def create_incident(data: dict, db: Session = Depends(get_db)):
    incident = models.Incident(**{k: v for k, v in data.items() if k in ["zone_id","type","severity","lat","lng"]})
    db.add(incident)
    db.commit()
    db.refresh(incident)
    dispatch = await auto_dispatch({**data, "id": incident.id})
    incident.assigned_team = dispatch.get("team", {}).get("name")
    incident.route_data = dispatch.get("route")
    incident.status = "assigned"
    db.commit()
    return {"incident": incident, "dispatch": dispatch}

@router.put("/{incident_id}/status")
def update_status(incident_id: int, data: dict, db: Session = Depends(get_db)):
    incident = db.query(models.Incident).filter(models.Incident.id == incident_id).first()
    if incident:
        incident.status = data.get("status", incident.status)
        db.commit()
    return incident