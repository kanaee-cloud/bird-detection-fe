/**
 * Zustand global store – shared state across pages.
 */
import { create } from 'zustand'

const useStore = create((set, get) => ({
  // ── Connection status ────────────────────────────────────────────────────
  wsConnected: false,
  setWsConnected: (v) => set({ wsConnected: v }),

  // ── Live detection feed ──────────────────────────────────────────────────
  liveDetections: [],     // last N detections from WS
  addLiveDetection: (det) =>
    set((s) => ({
      liveDetections: [det, ...s.liveDetections].slice(0, 50),
    })),
  clearLiveDetections: () => set({ liveDetections: [] }),

  // ── Active jobs ──────────────────────────────────────────────────────────
  jobs: [],
  setJobs: (jobs) => set({ jobs }),
  upsertJob: (job) =>
    set((s) => {
      const idx = s.jobs.findIndex((j) => j.id === job.id || j._id === job.id)
      if (idx >= 0) {
        const updated = [...s.jobs]
        updated[idx] = { ...updated[idx], ...job }
        return { jobs: updated }
      }
      return { jobs: [job, ...s.jobs] }
    }),
  updateJobProgress: (jobId, progress) =>
    set((s) => ({
      jobs: s.jobs.map((j) =>
        (j.id === jobId || j._id === jobId) ? { ...j, progress } : j
      ),
    })),

  // ── Stats ────────────────────────────────────────────────────────────────
  stats: null,
  setStats: (stats) => set({ stats }),

  // ── Notifications ────────────────────────────────────────────────────────
  notifications: [],
  addNotification: (n) =>
    set((s) => ({
      notifications: [{ id: Date.now(), ...n }, ...s.notifications].slice(0, 10),
    })),
  removeNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
}))

export default useStore
