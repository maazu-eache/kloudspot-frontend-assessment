import { Card, Placeholder } from 'react-bootstrap';

export default function KpiCard({
  title,
  value,
  subtitle,
  iconClass,
  iconBgClass = 'bg-brand-soft',
  accentClass = '',
  delta = null,
  comparisonLabel = 'vs yesterday',
  badge = null,
  footerExtra = null,
  loading = false,
  invertDeltaColor = false,
}) {
  const hasDelta = delta !== null && delta !== undefined && Number.isFinite(Number(delta));
  const numericDelta = hasDelta ? Number(delta) : 0;
  const isPositive = numericDelta > 0;
  const isNegative = numericDelta < 0;

  let deltaColorClass = 'badge-soft-neutral';
  let deltaIcon = 'bi-dash';

  if (isPositive) {
    deltaColorClass = invertDeltaColor ? 'badge-soft-high' : 'badge-soft-success';
    deltaIcon = 'bi-arrow-up-short';
  } else if (isNegative) {
    deltaColorClass = invertDeltaColor ? 'badge-soft-success' : 'badge-soft-high';
    deltaIcon = 'bi-arrow-down-short';
  }

  return (
    <Card className={`dashboard-card kpi-card ${accentClass} h-100`}>
      <Card.Body className="p-3 p-xl-4 d-flex flex-column justify-content-between">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div>
            <div className="text-secondary small fw-semibold mb-1">{title}</div>
            {badge}
          </div>
          <div className={`kpi-icon-badge ${iconBgClass}`}>
            <i className={`bi ${iconClass}`} />
          </div>
        </div>

        <div>
          {loading ? (
            <Placeholder as="div" animation="glow">
              <Placeholder xs={6} size="lg" className="rounded" />
            </Placeholder>
          ) : (
            <div className="kpi-value text-dark">{value}</div>
          )}

          {hasDelta ? (
            <div className="d-flex align-items-center gap-2 mt-2">
              <span
                className={`badge rounded-pill fw-semibold d-inline-flex align-items-center px-2 py-1 ${deltaColorClass}`}
              >
                <i className={`bi ${deltaIcon} fs-6 lh-1`} />
                {Math.abs(numericDelta)}%
              </span>
              <span className="text-secondary" style={{ fontSize: '0.78rem' }}>
                {comparisonLabel}
              </span>
            </div>
          ) : null}

          {footerExtra}

          {subtitle && (
            <div className="text-muted mt-2" style={{ fontSize: '0.77rem' }}>
              {subtitle}
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
