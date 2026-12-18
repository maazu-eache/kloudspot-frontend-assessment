import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Card, Col, ListGroup, ProgressBar, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  fetchDemographics,
  fetchDwell,
  fetchFootfall,
  fetchOccupancy,
} from '../services/api';
import { useSite } from '../context/SiteContext';
import { useCrowdSocket } from '../context/SocketContext';
import { computePercentDelta, formatDwellDuration, getRangeBounds } from '../utils/dateUtils';
import KpiCard from '../components/KpiCard';
import OccupancyChart from '../components/OccupancyChart';
import DemographicsCharts from '../components/DemographicsCharts';

function securitySoftClass(level) {
  const s = String(level || '').toLowerCase();
  if (s === 'high') return 'badge-soft-high';
  if (s === 'medium') return 'badge-soft-medium';
  return 'badge-soft-success';
}

function progressVariant(level) {
  const s = String(level || '').toLowerCase();
  if (s === 'high') return 'danger';
  if (s === 'medium') return 'warning';
  return 'primary';
}

function alertSeverityClass(severity) {
  const s = String(severity || '').toLowerCase();
  if (s === 'high') return 'badge-soft-high';
  if (s === 'medium') return 'badge-soft-medium';
  return 'badge-soft-low';
}

function getInitials(name) {
  if (!name) return 'VS';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DashboardPage() {
  const {
    selectedSiteId,
    selectedSite,
    sitesError,
    reloadSites,
    rangePreset,
    customDate,
  } = useSite();
  const { connected, alerts, liveBySite } = useCrowdSocket();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [footfallData, setFootfallData] = useState({ current: null, previous: null });
  const [dwellData, setDwellData] = useState({
    currentAvg: null,
    previousAvg: null,
    records: 0,
  });
  const [occupancyState, setOccupancyState] = useState({ timezone: '', buckets: [] });
  const [demographicsBuckets, setDemographicsBuckets] = useState([]);

  const rangeBounds = useMemo(
    () => getRangeBounds(rangePreset, customDate),
    [rangePreset, customDate]
  );

  const loadDashboard = useCallback(async () => {
    if (!selectedSiteId) return;
    setLoading(true);
    setError('');
    try {
      const { fromUtc, toUtc, prevFromUtc, prevToUtc } = rangeBounds;

      const [
        currFootfall,
        prevFootfall,
        currDwell,
        prevDwell,
        occRes,
        demoRes,
      ] = await Promise.all([
        fetchFootfall({ siteId: selectedSiteId, fromUtc, toUtc }),
        fetchFootfall({ siteId: selectedSiteId, fromUtc: prevFromUtc, toUtc: prevToUtc }),
        fetchDwell({ siteId: selectedSiteId, fromUtc, toUtc }),
        fetchDwell({ siteId: selectedSiteId, fromUtc: prevFromUtc, toUtc: prevToUtc }),
        fetchOccupancy({ siteId: selectedSiteId, fromUtc, toUtc }),
        fetchDemographics({ siteId: selectedSiteId, fromUtc, toUtc }),
      ]);

      setFootfallData({
        current: currFootfall?.footfall ?? 0,
        previous: prevFootfall?.footfall ?? 0,
      });

      setDwellData({
        currentAvg: currDwell?.avgDwellMinutes ?? 0,
        previousAvg: prevDwell?.avgDwellMinutes ?? 0,
        records: currDwell?.dwellRecords ?? 0,
      });

      setOccupancyState({
        timezone: occRes?.timezone || selectedSite?.timezone || '',
        buckets: Array.isArray(occRes?.buckets) ? occRes.buckets : [],
      });

      setDemographicsBuckets(Array.isArray(demoRes?.buckets) ? demoRes.buckets : []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard analytics.');
    } finally {
      setLoading(false);
    }
  }, [selectedSiteId, rangeBounds, selectedSite?.timezone]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const siteLive = liveBySite[selectedSiteId];
  const fallbackLatestOcc =
    occupancyState.buckets.length > 0
      ? Math.round(Number(occupancyState.buckets[occupancyState.buckets.length - 1]?.avg ?? 0))
      : null;

  const liveOccupancyValue =
    siteLive?.siteOccupancy !== undefined
      ? siteLive.siteOccupancy
      : fallbackLatestOcc;

  const maleLive = Number(siteLive?.genderCount?.male ?? 0);
  const femaleLive = Number(siteLive?.genderCount?.female ?? 0);
  const liveGenderTotal = maleLive + femaleLive;
  const maleLivePct = liveGenderTotal > 0 ? Math.round((maleLive / liveGenderTotal) * 100) : 50;

  const footfallDelta = computePercentDelta(footfallData.current, footfallData.previous);
  const dwellDelta = computePercentDelta(dwellData.currentAvg, dwellData.previousAvg);

  const siteAlerts = useMemo(
    () => alerts.filter((a) => !selectedSiteId || a.siteId === selectedSiteId).slice(0, 7),
    [alerts, selectedSiteId]
  );

  const zoneOccupancyTotal = useMemo(() => {
    if (!selectedSite?.zones || !siteLive?.zones) return 0;
    return selectedSite.zones.reduce((sum, z) => sum + Number(siteLive.zones[z.zoneId] || 0), 0);
  }, [selectedSite?.zones, siteLive?.zones]);

  return (
    <div className="d-flex flex-column gap-3">
      {/* Header Row */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <h4 className="fw-bold mb-0">
            {selectedSite ? selectedSite.name : 'Overview Dashboard'}
          </h4>
          <div className="text-secondary small">
            {selectedSite
              ? `${selectedSite.city}, ${selectedSite.country} · Timezone: ${selectedSite.timezone}`
              : 'Live occupancy, footfall, and demographic analytics'}
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <Button
            variant="light"
            size="sm"
            className="btn-surface d-inline-flex align-items-center gap-1"
            onClick={loadDashboard}
            disabled={loading || !selectedSiteId}
          >
            <i className="bi bi-arrow-clockwise" />
            <span>Refresh</span>
          </Button>

          <Button as={Link} to="/entries" size="sm" className="btn-brand d-inline-flex align-items-center gap-1">
            <i className="bi bi-table" />
            <span>View Crowd Entries</span>
          </Button>
        </div>
      </div>

      {sitesError && (
        <Alert variant="danger" className="d-flex align-items-center justify-content-between mb-0">
          <span>{sitesError}</span>
          <Button size="sm" variant="outline-danger" onClick={reloadSites}>
            Retry
          </Button>
        </Alert>
      )}

      {error && (
        <Alert variant="warning" className="d-flex align-items-center justify-content-between mb-0">
          <span>{error}</span>
          <Button size="sm" variant="outline-dark" onClick={loadDashboard}>
            Retry
          </Button>
        </Alert>
      )}

      {/* KPI Row */}
      <Row className="g-3">
        <Col sm={6} lg={4}>
          <KpiCard
            title="Live Occupancy"
            value={liveOccupancyValue !== null ? liveOccupancyValue.toLocaleString() : '—'}
            iconClass="bi-people-fill"
            iconBgClass="badge-soft-success"
            accentClass="accent-emerald"
            loading={loading && liveOccupancyValue === null}
            badge={
              <span className="badge rounded-pill badge-soft-success d-inline-flex align-items-center gap-1">
                <span className={`live-dot ${connected ? '' : 'offline'}`} style={{ width: 6, height: 6 }} />
                {siteLive?.siteOccupancy !== undefined ? 'Real-time Socket.IO' : 'Latest Hourly Avg'}
              </span>
            }
            footerExtra={
              siteLive?.genderCount ? (
                <div className="mt-2">
                  <ProgressBar style={{ height: 5 }} className="rounded-pill">
                    <ProgressBar now={maleLivePct} style={{ backgroundColor: '#006699' }} />
                    <ProgressBar now={100 - maleLivePct} style={{ backgroundColor: '#0ea5e9' }} />
                  </ProgressBar>
                </div>
              ) : null
            }
            subtitle={
              siteLive?.genderCount
                ? `Inside now: ${maleLive} Male · ${femaleLive} Female`
                : 'Updates automatically on visitor movement'
            }
          />
        </Col>

        <Col sm={6} lg={4}>
          <KpiCard
            title={rangePreset === 'today' ? "Today's Footfall" : 'Total Footfall'}
            value={
              footfallData.current !== null ? Number(footfallData.current).toLocaleString() : '—'
            }
            iconClass="bi-door-open-fill"
            iconBgClass="bg-brand-soft"
            delta={footfallDelta}
            comparisonLabel={rangeBounds.comparisonLabel}
            subtitle={
              footfallData.previous !== null
                ? `Previous period: ${Number(footfallData.previous).toLocaleString()} entries`
                : ''
            }
            loading={loading}
          />
        </Col>

        <Col sm={12} lg={4}>
          <KpiCard
            title="Average Dwell Time"
            value={formatDwellDuration(dwellData.currentAvg)}
            iconClass="bi-clock-history"
            iconBgClass="badge-soft-medium"
            accentClass="accent-amber"
            delta={dwellDelta}
            comparisonLabel={rangeBounds.comparisonLabel}
            subtitle={`${Number(dwellData.records || 0).toLocaleString()} completed dwell sessions`}
            loading={loading}
          />
        </Col>
      </Row>

      {/* Main Occupancy Timeline + Zone Breakdown */}
      <Row className="g-3">
        <Col xl={8}>
          <OccupancyChart
            buckets={occupancyState.buckets}
            timezone={occupancyState.timezone}
            loading={loading}
          />
        </Col>

        <Col xl={4}>
          <Card className="dashboard-card h-100">
            <Card.Body className="p-3 p-xl-4 d-flex flex-column">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div>
                  <h6 className="fw-bold mb-0">Zone Occupancy</h6>
                  <div className="text-secondary small">Live distribution across venue zones</div>
                </div>
                <Badge bg="light" text="dark" className="border fw-medium">
                  {selectedSite?.zones?.length || 0} Zones
                </Badge>
              </div>

              {!selectedSite?.zones?.length ? (
                <div className="text-secondary small my-auto text-center py-4">
                  No zones configured for this site.
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {selectedSite.zones.map((zone) => {
                    const count = siteLive?.zones?.[zone.zoneId];
                    const hasCount = count !== undefined && count !== null;
                    const pct =
                      hasCount && zoneOccupancyTotal > 0
                        ? Math.round((Number(count) / zoneOccupancyTotal) * 100)
                        : 0;

                    return (
                      <div key={zone.zoneId} className="p-3 rounded-3 bg-light border">
                        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                          <span className="small fw-semibold text-dark">{zone.name}</span>
                          <span
                            className={`badge rounded-pill text-uppercase flex-shrink-0 ${securitySoftClass(
                              zone.securityLevel
                            )}`}
                            style={{ fontSize: '0.66rem' }}
                          >
                            {zone.securityLevel}
                          </span>
                        </div>
                        <div className="d-flex align-items-center justify-content-between small text-secondary mb-2">
                          <span>Live count</span>
                          <span className="fw-bold text-dark tabular-nums">
                            {hasCount ? `${count} visitors (${pct}%)` : 'Waiting for tick...'}
                          </span>
                        </div>
                        <ProgressBar
                          now={hasCount ? pct : 0}
                          variant={progressVariant(zone.securityLevel)}
                          style={{ height: 6 }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Demographics Timeline & Split */}
      <DemographicsCharts
        buckets={demographicsBuckets}
        liveGenderCount={siteLive?.genderCount}
        loading={loading}
      />

      {/* Live Alerts Feed */}
      <Card className="dashboard-card">
        <Card.Body className="p-3 p-xl-4">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div className="d-flex align-items-center gap-2">
              <span className={`live-dot ${connected ? '' : 'offline'}`} />
              <div>
                <h6 className="fw-bold mb-0">Recent Live Alerts ({selectedSite?.name || 'Site'})</h6>
                <div className="text-secondary small">
                  Real-time entry &amp; exit events streamed via Socket.IO
                </div>
              </div>
            </div>
            <span
              className={`badge rounded-pill px-3 py-1 ${
                connected ? 'badge-soft-success' : 'bg-light text-secondary border'
              }`}
            >
              {connected ? 'Socket Connected' : 'Connecting...'}
            </span>
          </div>

          {siteAlerts.length === 0 ? (
            <div className="text-center text-secondary py-4 small bg-light rounded-3">
              Listening for live movement alerts at this site...
            </div>
          ) : (
            <ListGroup variant="flush">
              {siteAlerts.map((item) => (
                <ListGroup.Item
                  key={item.id}
                  className="px-0 py-2 d-flex flex-wrap align-items-center justify-content-between gap-2"
                >
                  <div className="d-flex align-items-center gap-3 min-w-0">
                    <span className="avatar-initials">{getInitials(item.personName)}</span>
                    <div className="min-w-0">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="small fw-semibold text-dark">
                          {item.personName || 'Visitor'}
                        </span>
                        <span className="badge rounded-pill badge-soft-neutral text-capitalize">
                          {item.direction || 'movement'}
                        </span>
                        <span
                          className={`badge rounded-pill text-uppercase ${alertSeverityClass(
                            item.severity
                          )}`}
                          style={{ fontSize: '0.66rem' }}
                        >
                          {item.severity || 'info'}
                        </span>
                      </div>
                      <div className="text-secondary text-truncate" style={{ fontSize: '0.78rem' }}>
                        {item.zoneName || item.zoneId}
                      </div>
                    </div>
                  </div>
                  <div className="text-muted small text-nowrap tabular-nums">
                    {item.ts ? new Date(item.ts).toLocaleTimeString() : 'Just now'}
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
