// Reusable badge component
export default function Badge({ children, color = 'cyan' }) {
  return <span className={`badge badge-${color}`}>{children}</span>
}

export function JobStatusBadge({ status }) {
  const map = {
    pending:   { color: 'yellow', label: '⏳ Pending' },
    running:   { color: 'cyan',   label: '▶ Running' },
    completed: { color: 'green',  label: '✓ Completed' },
    failed:    { color: 'red',    label: '✕ Failed' },
    cancelled: { color: 'gray',   label: '— Cancelled' },
  }
  const { color, label } = map[status] || { color: 'gray', label: status }
  return <Badge color={color}>{label}</Badge>
}

export function ConfidenceBadge({ value }) {
  const pct = Math.round(value * 100)
  const color = pct >= 80 ? 'green' : pct >= 60 ? 'cyan' : 'yellow'
  return <Badge color={color}>{pct}%</Badge>
}
