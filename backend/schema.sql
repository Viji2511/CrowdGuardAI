-- ============================================================
-- CrowdGuard AI — Supabase Schema
-- Run once in the Supabase SQL Editor:
--   Dashboard → SQL Editor → New query → paste → Run
-- ============================================================

-- Zone sensor readings
CREATE TABLE IF NOT EXISTS zone_readings (
    id             BIGSERIAL PRIMARY KEY,
    zone_id        TEXT        NOT NULL,
    density        FLOAT       NOT NULL,
    flow_velocity  FLOAT       NOT NULL,
    risk_level     TEXT        NOT NULL,
    crowd_count    INTEGER     NOT NULL,
    timestamp      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Incidents
CREATE TABLE IF NOT EXISTS incidents (
    id                BIGSERIAL PRIMARY KEY,
    zone_id           TEXT        NOT NULL,
    type              TEXT        NOT NULL,
    severity          TEXT        NOT NULL,
    status            TEXT        NOT NULL DEFAULT 'created',
    assigned_team     TEXT,
    lat               FLOAT       NOT NULL,
    lng               FLOAT       NOT NULL,
    route_data        JSONB,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at       TIMESTAMPTZ
);

-- Response teams  (seed with initial data below)
CREATE TABLE IF NOT EXISTS response_teams (
    id                  BIGSERIAL PRIMARY KEY,
    name                TEXT    NOT NULL,
    lat                 FLOAT   NOT NULL,
    lng                 FLOAT   NOT NULL,
    status              TEXT    NOT NULL DEFAULT 'available',
    specialization      TEXT    NOT NULL,
    assigned_incident   BIGINT
);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
    id            BIGSERIAL PRIMARY KEY,
    zone_id       TEXT        NOT NULL,
    message       TEXT        NOT NULL,
    severity      TEXT        NOT NULL,
    source        TEXT        NOT NULL DEFAULT 'system',
    acknowledged  BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_zone_readings_zone_id     ON zone_readings (zone_id);
CREATE INDEX IF NOT EXISTS idx_zone_readings_timestamp   ON zone_readings (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_status          ON incidents (status);
CREATE INDEX IF NOT EXISTS idx_alerts_acknowledged       ON alerts (acknowledged);

-- ============================================================
-- Row Level Security (RLS) — recommended for production
-- Enable RLS and add policies as needed in the Supabase UI
-- ============================================================
