/** Shared Recharts tooltip: values in text ink, a colored key carries identity. */
export default function ChartTooltip({ active, payload, label, formatter = (v) => v, labelFormatter = (l) => l }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[140px] rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-lift backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <p className="mb-1.5 text-xs font-semibold text-strong">{labelFormatter(label, payload)}</p>
      <div className="space-y-1">
        {payload.map((p) => (
          <div key={p.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload?.fill }} />
              {p.name}
            </span>
            <span className="font-semibold tabular-nums text-strong">{formatter(p.value, p.name)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
