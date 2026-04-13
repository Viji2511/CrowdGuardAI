from fastapi import APIRouter
from alert_engine import RESPONSE_TEAMS

router = APIRouter()

@router.get("/")
def get_teams():
    return RESPONSE_TEAMS

@router.get("/available")
def get_available():
    return [t for t in RESPONSE_TEAMS if t["status"] == "available"]