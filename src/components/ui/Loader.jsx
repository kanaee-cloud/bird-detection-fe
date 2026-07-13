export default function Loader({ size = 24, text = '' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div className="spinner" style={{ width: size, height: size }} />
      {text && <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{text}</span>}
    </div>
  )
}

export function PageLoader() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
      <Loader size={32} text="Memuat data..." />
    </div>
  )
}
