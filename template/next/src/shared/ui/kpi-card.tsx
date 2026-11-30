/**
 * The stat card — "a number that matters" (SDD/DESIGN.md §5).
 *
 * Part of the design system, not of one page: any screen that shows a metric
 * uses this card, so the accent, the status dot and the hover glow are decided
 * once. The label is what a visitor reads first and the value is the argument,
 * which is why the label is mono-chrome and the value carries the accent.
 */
export function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="card-metric">
      <p className="label-mono flex items-center gap-2">
        <span className="status-dot" />
        {label}
      </p>
      <p className="mt-3 text-metric-stat-mobile font-bold tracking-tight text-primary lg:text-metric-stat">
        {value}
      </p>
      <p className="mt-2 text-body-sm text-text-secondary">{sub}</p>
    </div>
  );
}
