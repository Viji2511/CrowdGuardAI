# ---------------------------------------------------------------------------
# models.py — Supabase table schema reference
# ---------------------------------------------------------------------------
# These are NOT ORM models. Supabase manages the database schema directly.
# Run the SQL in `backend/schema.sql` once inside your Supabase SQL Editor
# to create the required tables.
#
# Table names:
#   zone_readings   — live crowd density readings per zone
#   incidents       — detected/created incidents
#   response_teams  — available response teams
#   alerts          — generated alerts
# ---------------------------------------------------------------------------

from typing import TypedDict, Optional, Any
from datetime import datetime


class ZoneReading(TypedDict):
    id: int
    zone_id: str
    density: float
    flow_velocity: float
    risk_level: str
    crowd_count: int
    timestamp: str  # ISO 8601


class Incident(TypedDict):
    id: int
    zone_id: str
    type: str
    severity: str
    status: str                          # "created" | "assigned" | "resolved"
    assigned_team: Optional[str]
    lat: float
    lng: float
    route_data: Optional[Any]
    created_at: str
    resolved_at: Optional[str]


class ResponseTeam(TypedDict):
    id: int
    name: str
    lat: float
    lng: float
    status: str                          # "available" | "busy"
    specialization: str
    assigned_incident: Optional[int]


class Alert(TypedDict):
    id: int
    zone_id: str
    message: str
    severity: str
    source: str
    acknowledged: bool
    created_at: str