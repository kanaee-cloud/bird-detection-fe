import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../../store/useStore'
import { ConfidenceBadge } from '../ui/Badge'

export default function LiveFeed() {
  const { liveDetections } = useStore()

  return (
    <div className="chart-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div className="chart-title" style={{ marginBottom: 0 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span className="pulse-dot" /> Live Deteksi
          </span>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {liveDetections.length} event
        </span>
      </div>

      {liveDetections.length === 0 ? (
        <div className="empty-state" style={{ padding: '32px 0' }}>
          <div className="empty-icon">🦢</div>
          <div className="empty-title">Menunggu deteksi...</div>
          <div className="empty-sub">Upload video untuk memulai</div>
        </div>
      ) : (
        <div className="live-feed">
          <AnimatePresence initial={false}>
            {liveDetections.map((det, i) => (
              <motion.div
                key={`${det.track_id}-${det.job_id}-${i}`}
                className="feed-item"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
              >
                <img
                  src={`/images/${det.filename}`}
                  alt={det.label}
                  className="feed-thumb"
                  onError={e => { e.target.style.display = 'none' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, textTransform: 'capitalize' }}>
                    {det.label}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    ID #{det.track_id} · {det.timestamp_sec?.toFixed(1)}s
                  </div>
                </div>
                <ConfidenceBadge value={det.confidence} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
