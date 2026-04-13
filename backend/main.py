from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import asyncio
import json
from database import engine, get_db
import models
from crowd_engine import simulate_zone_reading, generate_heatmap_data, predict_risk_15min, PALANI_ZONES
from alert_engine import check_thresholds, auto_dispatch
from routes import analytics, incidents, nlp, teams, alerts

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="CrowdGuard AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analytics.router, prefix="/api/analytics", tags=["analytics"])
app.include_router(incidents.router, prefix="/api/incidents", tags=["incidents"])
app.include_router(nlp.router, prefix="/api/nlp", tags=["nlp"])
app.include_router(teams.router, prefix="/api/teams", tags=["teams"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["alerts"])

# In-memory state for WebSocket broadcast
current_zone_data = {}
density_history = {zone: [] for zone in PALANI_ZONES}
active_connections: list[WebSocket] = []
current_scenario = "thaipusam_peak"

async def broadcast(data: dict):
    dead = []
    for ws in active_connections:
        try:
            await ws.send_json(data)
        except:
            dead.append(ws)
    for ws in dead:
        active_connections.remove(ws)

async def crowd_simulation_loop():
    """Core loop: simulate readings every 2s, check thresholds, broadcast via WS."""
    global current_zone_data
    while True:
        await asyncio.sleep(2)
        readings = {}
        for zone_id in PALANI_ZONES:
            reading = simulate_zone_reading(zone_id, current_scenario)
            readings[zone_id] = reading
            density_history[zone_id].append(reading["density"])
            if len(density_history[zone_id]) > 30:
                density_history[zone_id].pop(0)
        
        current_zone_data = readings
        triggered_alerts = check_thresholds(readings)
        
        # Auto-dispatch for critical zones
        dispatches = []
        for alert in triggered_alerts:
            if alert["requires_dispatch"] and alert["severity"] == "critical":
                dispatch = await auto_dispatch(alert)
                dispatches.append(dispatch)
        
        predictions = {}
        for zone_id in PALANI_ZONES:
            predictions[zone_id] = predict_risk_15min(zone_id, density_history[zone_id])
        
        heatmap = generate_heatmap_data(readings)
        
        await broadcast({
            "type": "crowd_update",
            "zones": readings,
            "alerts": triggered_alerts,
            "dispatches": dispatches,
            "predictions": predictions,
            "heatmap": heatmap,
        })

@app.on_event("startup")
async def startup():
    asyncio.create_task(crowd_simulation_loop())

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)
            if msg.get("type") == "set_scenario":
                global current_scenario
                current_scenario = msg.get("scenario", "thaipusam_peak")
    except WebSocketDisconnect:
        active_connections.remove(websocket)

@app.get("/api/state")
def get_state():
    return {"zones": current_zone_data, "scenario": current_scenario}

@app.post("/api/scenario/{name}")
def set_scenario(name: str):
    global current_scenario
    if name in ["thaipusam_peak", "normal", "critical_zone3"]:
        current_scenario = name
    return {"scenario": current_scenario}

@app.get("/health")
def health():
    return {"status": "ok", "service": "CrowdGuard AI"}