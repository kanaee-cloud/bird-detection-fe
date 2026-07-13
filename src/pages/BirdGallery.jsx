import { useEffect, useState, useCallback } from 'react'
import { Search, SlidersHorizontal, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'
import BirdCard from '../components/birds/BirdCard'
import BirdModal from '../components/birds/BirdModal'
import { birdsApi } from '../services/api'
import { PageLoader } from '../components/ui/Loader'

const LIMIT = 24

export default function BirdGallery() {
  const [birds, setBirds] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState(null)
  const [search, setSearch] = useState('')
  const [minConf, setMinConf] = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  const fetchBirds = useCallback(async (p = 1) => {
    setLoading(true)
    try {
      const params = { page: p, limit: LIMIT, min_confidence: minConf }
      if (search.trim()) params.label = search.trim()
      const [data, countData] = await Promise.all([
        birdsApi.list(params),
        birdsApi.count(search.trim() ? { label: search.trim() } : {}),
      ])
      setBirds(data)
      setTotal(countData.count)
      setPage(p)
    } finally {
      setLoading(false)
    }
  }, [search, minConf])

  useEffect(() => { fetchBirds(1) }, [fetchBirds])

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div>
      {/* Toolbar */}
      <div className="page-header">
        <div>
          <div className="page-title">Bird Gallery</div>
          <div className="page-subtitle">{total} burung terdeteksi</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => fetchBirds(page)}>
            <RefreshCw size={14} />
          </button>
          <button
            className={`btn btn-secondary btn-sm${showFilters ? ' active' : ''}`}
            onClick={() => setShowFilters(s => !s)}
            style={showFilters ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : {}}
          >
            <SlidersHorizontal size={14} /> Filter
          </button>
        </div>
      </div>

      {/* Search + Filter bar */}
      <div style={{ marginBottom: 20 }}>
        <div style={{
          display: 'flex', gap: 10, alignItems: 'center',
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 10, padding: '8px 14px',
        }}>
          <Search size={16} color="var(--text-muted)" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchBirds(1)}
            placeholder="Cari label burung..."
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: 'var(--text-primary)', fontSize: 14,
            }}
          />
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="card card-sm"
            style={{ marginTop: 10 }}
          >
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              Min. Confidence: <strong style={{ color: 'var(--accent)' }}>{(minConf * 100).toFixed(0)}%</strong>
              <input
                type="range" min={0} max={1} step={0.05}
                value={minConf}
                onChange={e => setMinConf(parseFloat(e.target.value))}
                style={{ width: '100%' }}
              />
            </label>
          </motion.div>
        )}
      </div>

      {/* Grid */}
      {loading ? <PageLoader /> : birds.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <div className="empty-title">Tidak ada hasil</div>
          <div className="empty-sub">Coba ubah filter atau upload video baru</div>
        </div>
      ) : (
        <div className="bird-grid">
          {birds.map((bird, i) => (
            <motion.div
              key={bird._id || bird.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
            >
              <BirdCard bird={bird} onClick={setSelected} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 28 }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => fetchBirds(page - 1)}
            disabled={page <= 1}
          >← Prev</button>
          <span style={{ display: 'flex', alignItems: 'center', fontSize: 13, color: 'var(--text-muted)', padding: '0 8px' }}>
            {page} / {totalPages}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => fetchBirds(page + 1)}
            disabled={page >= totalPages}
          >Next →</button>
        </div>
      )}

      {/* Modal */}
      {selected && <BirdModal bird={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
