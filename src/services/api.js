/**
 * Axios instance + API service layer.
 * All calls go through Vite's proxy → FastAPI at :8000
 */
import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Birds ──────────────────────────────────────────────────────────────────
export const birdsApi = {
  list: (params = {}) => api.get('/birds', { params }).then(r => r.data),
  count: (params = {}) => api.get('/birds/count', { params }).then(r => r.data),
  get: (id) => api.get(`/birds/${id}`).then(r => r.data),
  delete: (id) => api.delete(`/birds/${id}`),
}

// ── Detection Jobs ─────────────────────────────────────────────────────────
export const detectionApi = {
  createJob: (file, coords = null) => {
    const form = new FormData()
    form.append('file', file)
    if (coords) {
      form.append('lat', coords.lat)
      form.append('lng', coords.lng)
    }
    return api.post('/detection/jobs', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 0, // no timeout for upload
    }).then(r => r.data)
  },
  listJobs: (limit = 20) => api.get('/detection/jobs', { params: { limit } }).then(r => r.data),
  getJob: (id) => api.get(`/detection/jobs/${id}`).then(r => r.data),
  deleteJob: (id) => api.delete(`/detection/jobs/${id}`),
}

// ── Statistics ─────────────────────────────────────────────────────────────
export const statsApi = {
  get: () => api.get('/stats').then(r => r.data),
}

// ── Health ─────────────────────────────────────────────────────────────────
export const healthApi = {
  check: () => axios.get('/health').then(r => r.data),
}

export default api
