import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { statsApi } from '../services/api'
import { PageLoader } from '../components/ui/Loader'
import StatCard from '../components/dashboard/StatCard'
import { Bird, Target, Video, Award } from 'lucide-react'
import useStore from '../store/useStore'

const COLORS = ['#22d3ee', '#818cf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#fb923c', '#38bdf8']

const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '10px 14px', fontSize: 13,
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  )
}

export default function Statistics() {
  const [loading, setLoading] = useState(true)
  const { stats, setStats } = useStore()

  useEffect(() => {
    statsApi.get().then(setStats).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const labelData = stats?.label_distribution || []
  const dailyData = stats?.daily_counts || []

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Statistics</div>
          <div className="page-subtitle">Analitik mendalam deteksi burung</div>
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        <StatCard icon={<Bird size={20} />} label="Total Deteksi" value={stats?.total_detections ?? 0} color="#22d3ee" />
        <StatCard icon={<Target size={20} />} label="Avg Confidence" value={stats?.avg_confidence ? `${(stats.avg_confidence * 100).toFixed(1)}%` : '—'} color="#818cf8" />
        <StatCard icon={<Video size={20} />} label="Total Jobs" value={stats?.total_jobs ?? 0} color="#34d399" />
        <StatCard icon={<Award size={20} />} label="Spesies Unik" value={labelData.length} color="#fbbf24" />
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {/* Bar Chart - Daily */}
        <div className="chart-container">
          <div className="chart-title">📅 Deteksi per Hari</div>
          {dailyData.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <div className="empty-icon">📉</div>
              <div className="empty-title">Belum ada data</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={dailyData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false} tickLine={false}
                  tickFormatter={v => v.slice(5)}
                />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="count" name="Deteksi" fill="#22d3ee" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart - Species */}
        <div className="chart-container">
          <div className="chart-title">🥧 Distribusi Spesies</div>
          {labelData.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <div className="empty-icon">🐦</div>
              <div className="empty-title">Belum ada data</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={labelData}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={50}
                  paddingAngle={3}
                >
                  {labelData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v, name) => [v, name]}
                  contentStyle={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 8, fontSize: 13,
                  }}
                />
                <Legend
                  formatter={(v) => <span style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Species table */}
      {labelData.length > 0 && (
        <div className="card">
          <div className="chart-title">📊 Tabel Spesies</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Rank', 'Spesies', 'Jumlah', 'Persentase', 'Bar'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labelData.map(({ label, count }, i) => {
                const pct = ((count / (stats?.total_detections || 1)) * 100).toFixed(1)
                return (
                  <tr key={label} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-muted)' }}>#{i + 1}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, fontWeight: 600, textTransform: 'capitalize' }}>{label}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13 }}>{count}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: COLORS[i % COLORS.length] }}>{pct}%</td>
                    <td style={{ padding: '10px 12px', width: 160 }}>
                      <div className="conf-bar" style={{ height: 6 }}>
                        <div
                          className="conf-bar-fill"
                          style={{
                            height: '100%',
                            width: `${pct}%`,
                            background: COLORS[i % COLORS.length],
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
