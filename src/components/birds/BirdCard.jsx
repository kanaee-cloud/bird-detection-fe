import { motion } from 'framer-motion'
import { ConfidenceBadge } from '../ui/Badge'

export default function BirdCard({ bird, onClick }) {
  const imgUrl = bird.image_url || `/images/${bird.filename}`

  return (
    <motion.div
      className="bird-card"
      onClick={() => onClick?.(bird)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      {bird.filename ? (
        <img
          src={imgUrl}
          alt={bird.label}
          className="bird-card-img"
          onError={e => {
            e.target.style.display = 'none'
            e.target.nextSibling.style.display = 'flex'
          }}
        />
      ) : null}
      <div
        className="bird-card-img-placeholder"
        style={{ display: bird.filename ? 'none' : 'flex' }}
      >🐦</div>

      <div className="bird-card-body">
        <div className="bird-card-label">{bird.label}</div>
        <div className="bird-card-meta">
          <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>ID #{bird.track_id}</span>
          <ConfidenceBadge value={bird.confidence} />
        </div>
        <div style={{ marginTop: 8 }}>
          <div className="conf-bar-wrap">
            <div className="conf-bar">
              <div
                className="conf-bar-fill"
                style={{ width: `${Math.round(bird.confidence * 100)}%` }}
              />
            </div>
            <span className="conf-value">{(bird.confidence * 100).toFixed(1)}%</span>
          </div>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
          ⏱ {bird.timestamp_sec}s
        </div>
      </div>
    </motion.div>
  )
}
