/**
 * useWebSocket – persistent global WebSocket connection.
 * Handles reconnection and dispatches events to Zustand store.
 */
import { useEffect, useRef } from 'react'
import useStore from '../store/useStore'

const WS_URL = `ws://${window.location.hostname}:8000/ws`
const RECONNECT_DELAY = 3000

export function useWebSocket() {
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)
  const { setWsConnected, addLiveDetection, updateJobProgress, upsertJob, addNotification } = useStore()

  useEffect(() => {
    function connect() {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        setWsConnected(true)
        console.log('🔌 WebSocket connected')
        if (reconnectTimer.current) {
          clearTimeout(reconnectTimer.current)
          reconnectTimer.current = null
        }
      }

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data)
          handleEvent(msg)
        } catch (e) {
          console.warn('WS parse error', e)
        }
      }

      ws.onclose = () => {
        setWsConnected(false)
        console.warn('🔌 WebSocket disconnected. Reconnecting...')
        reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY)
      }

      ws.onerror = (e) => {
        console.error('WS error', e)
        ws.close()
      }
    }

    function handleEvent(msg) {
      const { event, job_id, payload } = msg

      switch (event) {
        case 'job_started':
          upsertJob({ id: job_id, status: 'running', progress: { percent: 0, unique_birds: 0, ...payload } })
          addNotification({ type: 'info', message: `Job ${job_id.slice(0, 6)} dimulai` })
          break

        case 'progress':
          updateJobProgress(job_id, payload)
          break

        case 'detection':
          addLiveDetection({ ...payload, job_id })
          break

        case 'job_completed':
          upsertJob({ id: job_id, status: 'completed', progress: { percent: 100, unique_birds: payload.unique_birds } })
          addNotification({ type: 'success', message: `Job selesai! ${payload.unique_birds} burung terdeteksi.` })
          break

        case 'job_failed':
          upsertJob({ id: job_id, status: 'failed', error: payload.error })
          addNotification({ type: 'error', message: `Job gagal: ${payload.error}` })
          break

        default:
          break
      }
    }

    connect()

    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, []) // eslint-disable-line

  return wsRef
}
