from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, JSON
from sqlalchemy.sql import func
from database import Base

class ZoneReading(Base):
    __tablename__ = "zone_readings"
    id = Column(Integer, primary_key=True, index=True)
    zone_id = Column(String, index=True)
    density = Column(Float)
    flow_velocity = Column(Float)
    risk_level = Column(String)
    crowd_count = Column(Integer)
    timestamp = Column(DateTime, server_default=func.now())

class Incident(Base):
    __tablename__ = "incidents"
    id = Column(Integer, primary_key=True, index=True)
    zone_id = Column(String)
    type = Column(String)
    severity = Column(String)
    status = Column(String, default="created")
    assigned_team = Column(String, nullable=True)
    lat = Column(Float)
    lng = Column(Float)
    route_data = Column(JSON, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    resolved_at = Column(DateTime, nullable=True)

class ResponseTeam(Base):
    __tablename__ = "response_teams"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    lat = Column(Float)
    lng = Column(Float)
    status = Column(String, default="available")
    specialization = Column(String)
    assigned_incident = Column(Integer, nullable=True)

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    zone_id = Column(String)
    message = Column(String)
    severity = Column(String)
    source = Column(String)
    acknowledged = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())