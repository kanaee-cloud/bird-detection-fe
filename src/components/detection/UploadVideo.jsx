import { useState, useCallback } from 'react'
import { Upload, Film, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { detectionApi } from '../../services/api'
import useStore from '../../store/useStore'

export default function UploadVideo({ onJobCreated, coords }) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const { addNotification, upsertJob } = useStore()

  const handleFile = useCallback((file) => {
    if (!file) return
    const validTypes = ['video/mp4', 'video/avi', 'video/quicktime', 'video/x-matroska', 'video/webm']
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
      setError('Format tidak didukung. Gunakan MP4, AVI, MOV, MKV, atau WebM.')
      return
    }
    setSelectedFile(file)
    setError(null)
  }, [])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }, [handleFile])

  const onInputChange = (e) => handleFile(e.target.files[0])

  const startJob = async () => {
    if (!selectedFile) return
    setUploading(true)
    setError(null)
    try {
      const job = await detectionApi.createJob(selectedFile, coords)
      upsertJob({ ...job, id: job._id || job.id })
      addNotification({ type: 'info', message: `Upload berhasil! Job dimulai.` })
      onJobCreated?.(job)
      setSelectedFile(null)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Upload gagal. Coba lagi.'
      setError(msg)
      addNotification({ type: 'error', message: msg })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      {/* Drop zone */}
      <div
        className={`upload-zone${dragging ? ' dragging' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !selectedFile && document.getElementById('video-input').click()}
      >
        <input
          id="video-input"
          type="file"
          accept="video/*"
          style={{ display: 'none' }}
          onChange={onInputChange}
        />

        <AnimatePresence mode="wait">
          {selectedFile ? (
            <motion.div
              key="selected"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎬</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--accent)', marginBottom: 4 }}>
                {selectedFile.name}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {(selectedFile.size / 1e6).toFixed(1)} MB
              </div>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="upload-icon">
                <Upload size={48} color="var(--text-muted)" />
              </div>
              <div className="upload-title">Drag & Drop video di sini</div>
              <div className="upload-sub">atau klik untuk memilih file</div>
              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                MP4, AVI, MOV, MKV, WebM · Maks 2 GB
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          marginTop: 12, padding: '10px 14px', borderRadius: 8,
          background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)',
          display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--danger)',
        }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        {selectedFile && (
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedFile(null)}
              disabled={uploading}
            >
              Batal
            </button>
            <button
              className="btn btn-primary"
              onClick={startJob}
              disabled={uploading}
              style={{ flex: 1 }}
            >
              {uploading ? (
                <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Mengupload...</>
              ) : (
                <><Film size={16} /> Mulai Deteksi</>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
