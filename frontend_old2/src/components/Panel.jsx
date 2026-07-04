export default function Panel({ title, subtitle, actions, children }) {
  return (
    <section className="rounded-xl border border-base-border bg-base-panel p-5 shadow-panel">
      {(title || actions) && (
        <div className="flex items-center justify-between mb-4">
          <div>
            {title && <h2 className="font-display text-sm font-semibold text-ink">{title}</h2>}
            {subtitle && <p className="text-xs text-ink-dim mt-0.5">{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
