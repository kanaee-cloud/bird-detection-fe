import { useEffect, useState } from 'react'
import { Bird, Target, CheckCircle, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import StatCard from '../components/dashboard/StatCard'
import DetectionChart from '../components/dashboard/DetectionChart'
import LiveFeed from '../components/dashboard/LiveFeed'
import { statsApi, detectionApi } from '../services/api'
import useStore from '../store/useStore'
import { JobStatusBadge } from '../components/ui/Badge'
import { PageLoader } from '../components/ui/Loader'
import MapSection from '../components/dashboard/MapSection'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const { stats, setStats, jobs, setJobs } = useStore()

  useEffect(() => {
    Promise.all([
      statsApi.get().then(setStats),
      detectionApi.listJobs(5).then(setJobs),
    ]).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const dailyData = stats?.daily_counts || []

  return (
    <div>
      {/* Stat cards */}
      <div className="stats-grid">
        <StatCard
          icon={<Bird size={20} />}
          label="Total Deteksi"
          value={stats?.total_detections ?? 0}
          color="#22d3ee"
        />
        <StatCard
          icon={<Target size={20} />}
          label="Avg Confidence"
          value={stats?.avg_confidence ? `${(stats.avg_confidence * 100).toFixed(1)}%` : '—'}
          color="#818cf8"
        />
        <StatCard
          icon={<CheckCircle size={20} />}
          label="Jobs Selesai"
          value={`${stats?.completed_jobs ?? 0} / ${stats?.total_jobs ?? 0}`}
          color="#34d399"
        />
        <StatCard
          icon={<TrendingUp size={20} />}
          label="Spesies Unik"
          value={stats?.label_distribution?.length ?? 0}
          color="#fbbf24"
        />
      </div>

      {/* Main content grid */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <DetectionChart data={dailyData} />
        <LiveFeed />
      </div>

      <div style={{ marginBottom: 20 }}>
        <MapSection />
      </div>

      {/* Recent jobs */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>📋 Job Terbaru</div>
          <a href="/detection" style={{ fontSize: 13, color: 'var(--accent)' }}>Lihat semua →</a>
        </div>
        {jobs.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px 0' }}>
            <div className="empty-icon" style={{ fontSize: 32 }}>📭</div>
            <div className="empty-title">Belum ada job</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {jobs.map((job, i) => (
              <motion.div
                key={job._id || job.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', background: 'var(--bg-surface)',
                  borderRadius: 8, border: '1px solid var(--border)',
                }}
              >
                <span style={{ fontSize: 18 }}>🎬</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {job.original_name || job.filename}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {job.total_detections} burung terdeteksi
                  </div>
                </div>
                <JobStatusBadge status={job.status} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Species distribution */}
      {stats?.label_distribution?.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>🐦 Distribusi Spesies</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {stats.label_distribution.map(({ label, count }) => {
              const pct = Math.round((count / (stats.total_detections || 1)) * 100)
              return (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 100, fontSize: 13, textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
                    {label}
                  </div>
                  <div className="conf-bar" style={{ flex: 1, height: 6 }}>
                    <motion.div
                      className="conf-bar-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: 0.1 }}
                      style={{ height: '100%' }}
                    />
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 40, textAlign: 'right' }}>
                    {count}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
