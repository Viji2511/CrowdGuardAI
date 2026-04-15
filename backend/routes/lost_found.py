from fastapi import APIRouter
from datetime import datetime
import uuid

router = APIRouter()

# In-memory store (sufficient for hackathon demo)
_reports: list[dict] = []


@router.post("/report")
def create_report(data: dict):
    report = {
        "id": str(uuid.uuid4())[:8].upper(),
        "name": data.get("name", "Unknown"),
        "age": data.get("age"),
        "description": data.get("description", ""),
        "last_seen_zone": data.get("last_seen_zone", ""),
        "contact": data.get("contact", ""),
        "status": "searching",
        "reported_at": datetime.utcnow().isoformat(),
    }
    _reports.append(report)
    return report


@router.get("/")
def list_reports():
    return _reports


@router.put("/{report_id}/found")
def mark_found(report_id: str):
    for r in _reports:
        if r["id"] == report_id:
            r["status"] = "found"
            r["resolved_at"] = datetime.utcnow().isoformat()
            return r
    return {"error": "not found"}
