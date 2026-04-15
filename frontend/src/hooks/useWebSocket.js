import { useEffect, useRef } from 'react'
import { useCrowdStore } from '../store/crowdStore'

// Use relative WS path so Vite proxy handles it in dev
// In production, change to ws://<your-domain>/ws
const WS_URL = `ws://${window.location.host}/ws`

export function useWebSocket() {
  const ws = useRef(null)
  const { updateFromWS, setConnected, setScenario: setScenarioState } = useCrowdStore()

  useEffect(() => {
    const connect = () => {
      try {
        ws.current = new WebSocket(WS_URL)
        ws.current.onopen  = () => { setConnected(true);  console.log('[WS] connected') }
        ws.current.onmessage = (e) => {
          try { updateFromWS(JSON.parse(e.data)) } catch { /* ignore malformed */ }
        }
        ws.current.onclose = () => { setConnected(false); setTimeout(connect, 2000) }
        ws.current.onerror = () => ws.current?.close()
      } catch (err) {
        console.warn('[WS] connect error', err)
        setTimeout(connect, 3000)
      }
    }
    connect()
    return () => { ws.current?.close() }
  }, [])

  const setScenario = (name) => {
    setScenarioState(name)
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'set_scenario', scenario: name }))
    }
  }

  return { setScenario }
}
