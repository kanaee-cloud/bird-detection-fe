import { useEffect, useCallback } from 'react'
import { RefreshCw } from 'lucide-react'
import UploadVideo from '../components/detection/UploadVideo'
import JobList from '../components/detection/JobList'
import LiveFeed from '../components/dashboard/LiveFeed'
import { detectionApi } from '../services/api'
import useStore from '../store/useStore'

export default function Detection() {
  const { jobs, setJobs } = useStore()

  const fetchJobs = useCallback(async () => {
    const data = await detectionApi.listJobs(30)
    setJobs(data)
  }, [setJobs])

  useEffect(() => { fetchJobs() }, [fetchJobs])

  // Poll running jobs every 5s
  useEffect(() => {
    const hasRunning = jobs.some(j => j.status === 'running' || j.status === 'pending')
    if (!hasRunning) return
    const timer = setInterval(fetchJobs, 5000)
    return () => clearInterval(timer)
  }, [jobs, fetchJobs])

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Detection Jobs</div>
          <div className="page-subtitle">Upload video & pantau proses deteksi burung secara real-time</div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={fetchJobs}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="grid-2">
        {/* Left: Upload + Jobs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Upload */}
          <div className="card">
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>
              🎬 Upload Video Baru
            </div>
            <UploadVideo onJobCreated={fetchJobs} />
          </div>

          {/* Job list */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>📋 Semua Job</div>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{jobs.length} total</span>
            </div>
            <JobList jobs={jobs} onRefresh={fetchJobs} />
          </div>
        </div>

        {/* Right: Live feed */}
        <div>
          <LiveFeed />

          {/* Tips */}
          <div className="card card-sm" style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--text-secondary)' }}>
              💡 Tips Deteksi Akurat
            </div>
            <ul style={{ fontSize: 12, color: 'var(--text-muted)', paddingLeft: 16, lineHeight: 2 }}>
              <li>Gunakan video resolusi minimal 720p</li>
              <li>Pastikan pencahayaan cukup (siang hari lebih baik)</li>
              <li>Hindari gerakan kamera yang terlalu cepat</li>
              <li>Format MP4 H.264 direkomendasikan</li>
              <li>Model YOLOv8s mendeteksi kelas COCO: bird (class 14)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
