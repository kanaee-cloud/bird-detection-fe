import { motion } from 'framer-motion'

export default function StatCard({ icon, label, value, color = '#22d3ee', change, changeLabel }) {
  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="stat-icon" style={{ background: `${color}18`, color }}>
        {icon}
      </div>
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
      {change !== undefined && (
        <div className="stat-change" style={{ color: change >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          <span>{change >= 0 ? '↑' : '↓'}</span>
          <span>{changeLabel || `${Math.abs(change)}%`}</span>
        </div>
      )}
    </motion.div>
  )
}
