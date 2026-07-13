import { useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'
import useStore from '../../store/useStore'
import { AnimatePresence, motion } from 'framer-motion'

const PAGE_META = {
  '/':           { title: 'Dashboard', subtitle: 'Ringkasan monitoring burung secara real-time' },
  '/gallery':    { title: 'Bird Gallery', subtitle: 'Semua burung yang berhasil terdeteksi' },
  '/detection':  { title: 'Detection Jobs', subtitle: 'Upload video & pantau proses deteksi' },
  '/statistics': { title: 'Statistics', subtitle: 'Analitik dan tren deteksi burung' },
}

export default function Header() {
  const location = useLocation()
  const meta = PAGE_META[location.pathname] || { title: 'BirdWatch', subtitle: '' }
  const { notifications, removeNotification } = useStore()

  return (
    <>
      <header className="header">
        <div>
          <div className="header-title">{meta.title}</div>
          <div className="header-subtitle">{meta.subtitle}</div>
        </div>
        <div className="header-actions">
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Bell size={18} color="var(--text-secondary)" />
            {notifications.length > 0 && (
              <span style={{
                position: 'absolute', top: -4, right: -4,
                background: 'var(--accent)', color: '#000',
                fontSize: 9, fontWeight: 700,
                width: 14, height: 14, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{notifications.length}</span>
            )}
          </div>
        </div>
      </header>

      {/* Toast notifications */}
      <div className="notifications">
        <AnimatePresence>
          {notifications.slice(0, 4).map(n => (
            <motion.div
              key={n.id}
              className={`toast ${n.type}`}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              transition={{ duration: 0.25 }}
            >
              <span>
                {n.type === 'success' ? '✅' : n.type === 'error' ? '❌' : 'ℹ️'}
              </span>
              <span style={{ flex: 1, fontSize: 13 }}>{n.message}</span>
              <button
                onClick={() => removeNotification(n.id)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
              >✕</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
