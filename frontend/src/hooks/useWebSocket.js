import { useEffect, useRef } from 'react'
import { useCrowdStore } from '../store/crowdStore'

export function useWebSocket() {
  const ws = useRef(null)
  const { updateFromWS, setConnected, scenario } = useCrowdStore()

  useEffect(() => {
    const connect = () => {
      ws.current = new WebSocket('ws://localhost:8000/ws')
      ws.current.onopen = () => { setConnected(true); console.log('WS connected') }
      ws.current.onmessage = (e) => { const data = JSON.parse(e.data); updateFromWS(data) }
      ws.current.onclose = () => { setConnected(false); setTimeout(connect, 2000) }
      ws.current.onerror = () => ws.current.close()
    }
    connect()
    return () => ws.current?.close()
  }, [])

  const setScenario = (name) => {
    if (ws.current?.readyState === 1) {
      ws.current.send(JSON.stringify({ type: 'set_scenario', scenario: name }))
    }
  }

  return { setScenario }
}