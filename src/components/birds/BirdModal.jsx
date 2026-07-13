import { motion, AnimatePresence } from 'framer-motion'
import { X, MapPin, Clock, Tag, Award } from 'lucide-react'
import { ConfidenceBadge } from '../ui/Badge'

export default function BirdModal({ bird, onClose }) {
  if (!bird) return null
  const imgUrl = bird.image_url || `/images/${bird.filename}`
  const bbox = bird.bbox || {}

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="modal"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={e => e.stopPropagation()}
        >
          <div className="modal-header">
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, textTransform: 'capitalize' }}>
                {bird.label}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Track ID #{bird.track_id}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ConfidenceBadge value={bird.confidence} />
              <button
                onClick={onClose}
                className="btn btn-secondary btn-icon"
                style={{ padding: '6px 8px' }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="modal-body">
            {/* Image */}
            <div style={{
              width: '100%', borderRadius: 12, overflow: 'hidden',
              background: 'var(--bg-surface)', marginBottom: 20,
              border: '1px solid var(--border)',
            }}>
              <img
                src={imgUrl}
                alt={bird.label}
                style={{ width: '100%', maxHeight: 320, objectFit: 'contain' }}
                onError={e => {
                  e.target.parentElement.innerHTML = '<div style="height:200px;display:flex;align-items:center;justify-content:center;font-size:60px;opacity:0.3">🐦</div>'
                }}
              />
            </div>

            {/* Details grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <InfoRow icon={<Tag size={14} />} label="Label" value={bird.label} />
              <InfoRow icon={<Award size={14} />} label="Confidence" value={`${(bird.confidence * 100).toFixed(2)}%`} />
              <InfoRow icon={<Clock size={14} />} label="Timestamp" value={`${bird.timestamp_sec}s`} />
              <InfoRow icon={<MapPin size={14} />} label="Bounding Box"
                value={bbox.xmin !== undefined
                  ? `(${bbox.xmin}, ${bbox.ymin}) → (${bbox.xmax}, ${bbox.ymax})`
                  : '—'}
              />
            </div>

            {/* Confidence bar */}
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                Confidence Score
              </div>
              <div className="conf-bar-wrap">
                <div className="conf-bar" style={{ height: 8 }}>
                  <motion.div
                    className="conf-bar-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${bird.confidence * 100}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    style={{ height: '100%' }}
                  />
                </div>
                <span className="conf-value" style={{ fontSize: 14, fontWeight: 700 }}>
                  {(bird.confidence * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {bird.filename && (
              <div style={{ marginTop: 14, fontSize: 11, color: 'var(--text-muted)', wordBreak: 'break-all' }}>
                📁 {bird.filename}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

function InfoRow({ icon, label, value }) {
  return (
    <div style={{
      background: 'var(--bg-surface)', borderRadius: 8,
      padding: '10px 14px', border: '1px solid var(--border)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 }}>
        {icon} {label}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, textTransform: 'capitalize' }}>{value}</div>
    </div>
  )
}
