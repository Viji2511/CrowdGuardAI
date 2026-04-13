import { create } from 'zustand'

export const useCrowdStore = create((set) => ({
  zones: {},
  alerts: [],
  dispatches: [],
  predictions: {},
  heatmap: [],
  stats: { total_crowd: 0, critical_count: 0, high_risk_count: 0, zones_monitored: 6 },
  scenario: 'thaipusam_peak',
  connected: false,
  nlpHistory: [],

  setConnected: (v) => set({ connected: v }),
  setScenario: (s) => set({ scenario: s }),

  updateFromWS: (data) => set((state) => ({
    zones: data.zones || state.zones,
    alerts: data.alerts || [],
    dispatches: data.dispatches?.length ? data.dispatches : state.dispatches,
    predictions: data.predictions || state.predictions,
    heatmap: data.heatmap || state.heatmap,
    stats: {
      total_crowd: Object.values(data.zones || {}).reduce((a, z) => a + z.crowd_count, 0),
      critical_count: Object.values(data.zones || {}).filter(z => z.risk_level === 'critical').length,
      high_risk_count: Object.values(data.zones || {}).filter(z => z.risk_level === 'high').length,
      zones_monitored: Object.keys(data.zones || {}).length,
    }
  })),

  addNlpMessage: (msg) => set((state) => ({ nlpHistory: [...state.nlpHistory, msg] })),
}))