from fastapi import APIRouter, Depends
from supabase import Client
from database import get_db
from alert_engine import auto_dispatch

router = APIRouter()


@router.get("/active")
def get_active(db: Client = Depends(get_db)):
    response = db.table("incidents").select("*").neq("status", "resolved").execute()
    return response.data


@router.post("/create")
async def create_incident(data: dict, db: Client = Depends(get_db)):
    insert_data = {k: v for k, v in data.items() if k in ["zone_id", "type", "severity", "lat", "lng"]}
    insert_data["status"] = "created"
    response = db.table("incidents").insert(insert_data).execute()
    incident = response.data[0]

    dispatch = await auto_dispatch({**data, "id": incident["id"]})

    db.table("incidents").update({
        "assigned_team": dispatch.get("team", {}).get("name"),
        "route_data": dispatch.get("route"),
        "status": "assigned",
    }).eq("id", incident["id"]).execute()

    incident["assigned_team"] = dispatch.get("team", {}).get("name")
    incident["route_data"] = dispatch.get("route")
    incident["status"] = "assigned"

    return {"incident": incident, "dispatch": dispatch}


@router.put("/{incident_id}/status")
def update_status(incident_id: int, data: dict, db: Client = Depends(get_db)):
    new_status = data.get("status")
    response = db.table("incidents").update({"status": new_status}).eq("id", incident_id).execute()
    return response.data[0] if response.data else {}