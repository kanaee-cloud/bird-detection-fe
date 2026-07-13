import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Bird, Video, BarChart2, Wifi, WifiOff } from 'lucide-react'
import useStore from '../../store/useStore'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/gallery', icon: Bird, label: 'Bird Gallery' },
  { to: '/detection', icon: Video, label: 'Detection' },
  { to: '/statistics', icon: BarChart2, label: 'Statistics' },
]

export default function Sidebar() {
  const { wsConnected, jobs } = useStore()
  const runningJobs = jobs.filter(j => j.status === 'running').length

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🦅</div>
        <div>
          <div className="sidebar-logo-text">BirdWatch</div>
          <div className="sidebar-logo-sub">AI Monitoring</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Menu</div>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={17} />
            {label}
            {label === 'Detection' && runningJobs > 0 && (
              <span className="nav-item-badge">{runningJobs}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="ws-status">
          <span className={`ws-dot${wsConnected ? ' connected' : ''}`} />
          {wsConnected ? (
            <><Wifi size={13} /><span>Real-time aktif</span></>
          ) : (
            <><WifiOff size={13} /><span>Reconnecting...</span></>
          )}
        </div>
      </div>
    </aside>
  )
}
