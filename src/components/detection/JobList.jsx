import { Trash2, Bird } from 'lucide-react'
import { motion } from 'framer-motion'
import { JobStatusBadge } from '../ui/Badge'
import { detectionApi } from '../../services/api'
import useStore from '../../store/useStore'

export default function JobList({ jobs, onRefresh }) {
  const { addNotification } = useStore()

  const deleteJob = async (job) => {
    const id = job._id || job.id
    if (!window.confirm(`Hapus job "${job.original_name}"?`)) return
    try {
      await detectionApi.deleteJob(id)
      addNotification({ type: 'success', message: 'Job dihapus.' })
      onRefresh?.()
    } catch {
      addNotification({ type: 'error', message: 'Gagal menghapus job.' })
    }
  }

  if (!jobs.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon"><Bird size={40} /></div>
        <div className="empty-title">Belum ada job</div>
        <div className="empty-sub">Upload video untuk memulai deteksi</div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {jobs.map((job, i) => {
        const id = job._id || job.id
        const progress = job.progress || {}
        const isRunning = job.status === 'running'
        return (
          <motion.div
            key={id}
            className="job-item"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            {/* Icon */}
            <div style={{
              width: 40, height: 40, borderRadius: 8, flexShrink: 0,
              background: isRunning ? 'var(--accent-dim)' : 'var(--bg-surface)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {isRunning
                ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                : <Bird size={18} color="var(--text-muted)" />}
            </div>

            {/* Info */}
            <div className="job-info">
              <div className="job-name">{job.original_name || job.filename}</div>
              <div className="job-meta">
                {job.total_detections > 0 && `${job.total_detections} burung · `}
                {isRunning && `Frame ${progress.current_frame ?? 0}/${progress.total_frames ?? 0} · `}
                {new Date(job.created_at).toLocaleString('id-ID')}
              </div>

              {/* Progress bar for running jobs */}
              {isRunning && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>{progress.unique_birds ?? 0} burung unik</span>
                    <span>{progress.percent ?? 0}%</span>
                  </div>
                  <div className="progress-wrap">
                    <motion.div
                      className="progress-bar"
                      animate={{ width: `${progress.percent ?? 0}%` }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Status & actions */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
              <JobStatusBadge status={job.status} />
              {job.status !== 'running' && (
                <button
                  className="btn btn-danger btn-sm btn-icon"
                  onClick={() => deleteJob(job)}
                  title="Hapus"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
