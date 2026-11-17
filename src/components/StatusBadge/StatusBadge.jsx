function StatusBadge({ status }) {
  const colors = {
    ONLINE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    WARNING: "bg-amber-50 text-amber-700 border-amber-200",
    OFFLINE: "bg-rose-50 text-rose-700 border-rose-200",
    ACTIVE: "bg-blue-50 text-blue-700 border-blue-200",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase border ${colors[status] || colors.ONLINE}`}
    >
      ● {status}
    </span>
  );
}

export default StatusBadge;