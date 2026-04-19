export function StatusBadge({ status }) {
  const map = {
    'Pending':     'badge-pending',
    'In Progress': 'badge-progress',
    'Resolved':    'badge-resolved',
    'Rejected':    'badge-rejected',
  };
  const icons = {
    'Pending': '🕐', 'In Progress': '⚡', 'Resolved': '✅', 'Rejected': '❌'
  };
  return (
    <span className={`badge ${map[status] || 'badge-pending'}`}>
      {icons[status]} {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const map = {
    'Low': 'badge-low', 'Medium': 'badge-medium',
    'High': 'badge-high', 'Critical': 'badge-critical',
  };
  return (
    <span className={`badge ${map[priority] || 'badge-medium'}`}>
      <span className={`dot dot-${priority?.toLowerCase()}`} />
      {priority}
    </span>
  );
}
