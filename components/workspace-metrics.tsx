import type { ReactNode } from "react";

export function WorkspaceMetrics({ items }: { items: { label: string; value: string | number; icon?: ReactNode }[] }) {
  return <dl className="metric-grid">{items.map(({ label, value, icon }) => <div key={label} className="metric-card">
    {icon && <span className="metric-icon">{icon}</span>}
    <dt>{label}</dt><dd>{value}</dd>
  </div>)}</dl>;
}
