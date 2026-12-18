import { useMemo, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Badge,
  Button,
  Dropdown,
  Form,
  Offcanvas,
  Spinner,
} from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { useCrowdSocket } from '../context/SocketContext';
import { RANGE_PRESETS } from '../utils/dateUtils';
import CustomSelect from './CustomSelect';

function severityBadgeClass(severity) {
  const s = String(severity || '').toLowerCase();
  if (s === 'high') return 'badge-soft-high';
  if (s === 'medium') return 'badge-soft-medium';
  return 'badge-soft-low';
}

function directionLabel(direction) {
  const d = String(direction || '').toLowerCase();
  if (d === 'entry') return { text: 'Site Entry', icon: 'bi-box-arrow-in-right text-success' };
  if (d === 'exit') return { text: 'Site Exit', icon: 'bi-box-arrow-right text-warning' };
  if (d === 'zone-entry') return { text: 'Zone Entry', icon: 'bi-arrow-right-circle text-brand' };
  if (d === 'zone-exit') return { text: 'Zone Exit', icon: 'bi-arrow-left-circle text-secondary' };
  return { text: direction || 'Movement', icon: 'bi-activity text-primary' };
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const {
    sites,
    selectedSiteId,
    selectedSite,
    setSelectedSiteId,
    sitesLoading,
    rangePreset,
    setRangePreset,
    customDate,
    setCustomDate,
  } = useSite();
  const { connected, alerts, unreadCount, markAlertsRead, clearAlerts } = useCrowdSocket();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [filterAlertsBySite, setFilterAlertsBySite] = useState(true);

  const visibleAlerts = useMemo(() => {
    if (!filterAlertsBySite || !selectedSiteId) return alerts;
    return alerts.filter((a) => a.siteId === selectedSiteId);
  }, [alerts, filterAlertsBySite, selectedSiteId]);

  const openAlertsDrawer = () => {
    setAlertsOpen(true);
    markAlertsRead();
  };

  const SidebarContent = ({ onNavigate }) => (
    <div className="d-flex flex-column h-100 p-3">
      <div className="brand-lockup-card d-flex align-items-center justify-content-between mb-4">
        <img
          src="/kloudspot-logo.png"
          alt="Kloudspot"
          style={{ height: 34, width: 'auto', objectFit: 'contain' }}
        />
        <span
          className="badge rounded-pill badge-soft-primary"
          style={{ fontSize: '0.66rem', letterSpacing: '0.03em' }}
        >
          CROWD AI
        </span>
      </div>

      <div
        className="text-uppercase text-white-50 fw-semibold px-2 mb-2"
        style={{ fontSize: '0.68rem', letterSpacing: '0.08em' }}
      >
        Operations
      </div>

      <nav className="d-flex flex-column gap-1 mb-auto">
        <NavLink
          to="/dashboard"
          onClick={onNavigate}
          className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-grid-1x2-fill" />
          <span>Overview Dashboard</span>
        </NavLink>
        <NavLink
          to="/entries"
          onClick={onNavigate}
          className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-table" />
          <span>Crowd Entries</span>
        </NavLink>
      </nav>

      <div className="mt-4 p-3 rounded-3 border border-white border-opacity-10 bg-white bg-opacity-10 small">
        <div className="d-flex align-items-center justify-content-between mb-1">
          <span className="text-white-50">Socket Stream</span>
          <span className="d-inline-flex align-items-center gap-2 fw-semibold text-white">
            <span className={`live-dot ${connected ? '' : 'offline'}`} />
            {connected ? 'Live' : 'Connecting'}
          </span>
        </div>
        <div className="text-white-50 text-truncate" style={{ fontSize: '0.75rem' }}>
          {selectedSite ? `${selectedSite.name} · ${selectedSite.city}` : 'Select a site'}
        </div>
      </div>

      <div className="mt-3 pt-3 border-top border-white border-opacity-10 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2 min-w-0 pe-2">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
            style={{ width: 32, height: 32, backgroundColor: 'var(--ks-primary)', fontSize: '0.78rem' }}
          >
            {(user?.name || 'U').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-white small fw-semibold text-truncate">{user?.name || 'Operator'}</div>
            <div className="text-white-50 text-truncate" style={{ fontSize: '0.72rem' }}>
              {user?.email}
            </div>
          </div>
        </div>
        <Button
          variant="outline-light"
          size="sm"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
          className="flex-shrink-0"
        >
          <i className="bi bi-box-arrow-right" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="app-shell">
      {/* Desktop Sticky Sidebar */}
      <aside className="app-sidebar d-none d-lg-flex">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Offcanvas */}
      <Offcanvas
        show={mobileNavOpen}
        onHide={() => setMobileNavOpen(false)}
        className="text-bg-dark"
        style={{ backgroundColor: 'var(--ks-sidebar-bg)', width: 272 }}
      >
        <Offcanvas.Header closeButton closeVariant="white" className="border-bottom border-white border-opacity-10">
          <Offcanvas.Title className="fs-6 fw-bold">Navigation</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0">
          <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
        </Offcanvas.Body>
      </Offcanvas>

      {/* Main Content Area */}
      <div className="app-main">
        <header className="app-topbar px-3 px-lg-4 py-2">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <Button
                variant="outline-secondary"
                size="sm"
                className="d-lg-none"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation menu"
              >
                <i className="bi bi-list fs-5" />
              </Button>

              <img
                src="/kloudspot-icon.svg"
                alt="Kloudspot"
                className="d-lg-none"
                style={{ height: 24, width: 'auto' }}
              />

              <div className="d-flex align-items-center gap-2">
                {sitesLoading && sites.length === 0 ? (
                  <Spinner animation="border" size="sm" />
                ) : (
                  <CustomSelect
                    ariaLabel="Select site"
                    iconClass="bi-geo-alt-fill"
                    value={selectedSiteId}
                    onChange={setSelectedSiteId}
                    placeholder="No sites available"
                    minWidth={210}
                    options={sites.map((site) => ({
                      value: site.siteId,
                      label: `${site.name} (${site.city})`,
                    }))}
                  />
                )}
              </div>

              <div className="d-flex align-items-center gap-2">
                <CustomSelect
                  ariaLabel="Select time range"
                  iconClass="bi-calendar3"
                  value={rangePreset}
                  onChange={setRangePreset}
                  minWidth={145}
                  options={[
                    ...RANGE_PRESETS.map((preset) => ({
                      value: preset.id,
                      label: preset.label,
                    })),
                    { value: 'custom', label: 'Custom Date' },
                  ]}
                />

                {rangePreset === 'custom' && (
                  <Form.Control
                    type="date"
                    size="sm"
                    aria-label="Custom date"
                    className="custom-date-input"
                    value={customDate}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setCustomDate(e.target.value)}
                    style={{ width: 148 }}
                  />
                )}
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <span
                className="d-none d-md-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill border bg-light small"
                title={connected ? 'Connected to Socket.IO stream' : 'Reconnecting to Socket.IO'}
              >
                <span className={`live-dot ${connected ? '' : 'offline'}`} />
                <span className="fw-medium text-secondary">
                  {connected ? 'Live Stream' : 'Offline'}
                </span>
              </span>

              <Button
                variant="light"
                size="sm"
                className="btn-surface d-inline-flex align-items-center gap-2"
                onClick={openAlertsDrawer}
                aria-label="Open live alerts"
              >
                <i className="bi bi-bell-fill text-brand" />
                <span className="d-none d-sm-inline">Alerts</span>
                {unreadCount > 0 && (
                  <Badge bg="danger" pill>
                    {unreadCount}
                  </Badge>
                )}
              </Button>

              <Dropdown align="end">
                <Dropdown.Toggle variant="light" size="sm" className="custom-select-toggle d-flex align-items-center gap-2">
                  <i className="bi bi-person-circle text-brand" />
                  <span className="d-none d-md-inline">{user?.name || 'User'}</span>
                  <i className="bi bi-chevron-down custom-select-chevron" />
                </Dropdown.Toggle>
                <Dropdown.Menu className="custom-dropdown-menu">
                  <Dropdown.Header className="small">{user?.email}</Dropdown.Header>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={logout} className="custom-dropdown-item text-danger">
                    <i className="bi bi-box-arrow-right me-2" />
                    Sign Out
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
        </header>

        <main className="flex-grow-1 p-3 p-lg-4">
          <Outlet />
        </main>
      </div>

      {/* Live Alerts Offcanvas Drawer */}
      <Offcanvas show={alertsOpen} onHide={() => setAlertsOpen(false)} placement="end">
        <Offcanvas.Header closeButton className="border-bottom">
          <Offcanvas.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            <span className={`live-dot ${connected ? '' : 'offline'}`} />
            Real-Time Zone Alerts
            <Badge bg="light" text="dark" className="border" pill>
              {visibleAlerts.length}
            </Badge>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column p-0">
          <div className="px-3 py-2 bg-light border-bottom d-flex align-items-center justify-content-between">
            <Form.Check
              type="switch"
              id="filter-alerts-site"
              label="Selected site only"
              className="small mb-0"
              checked={filterAlertsBySite}
              onChange={(e) => setFilterAlertsBySite(e.target.checked)}
            />
            <Button
              variant="link"
              size="sm"
              className="text-decoration-none text-secondary p-0"
              onClick={clearAlerts}
              disabled={alerts.length === 0}
            >
              Clear all
            </Button>
          </div>

          <div className="flex-grow-1 overflow-auto p-3">
            {visibleAlerts.length === 0 ? (
              <div className="text-center text-secondary py-5 small">
                <i className="bi bi-bell-slash fs-2 d-block mb-2 opacity-50" />
                No live alerts captured yet. Events appear automatically as visitors enter or exit zones.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {visibleAlerts.map((alert) => {
                  const dir = directionLabel(alert.direction);
                  return (
                    <div
                      key={alert.id}
                      className="p-3 border rounded-3 bg-white shadow-sm"
                    >
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                        <span className="small fw-semibold d-flex align-items-center gap-1">
                          <i className={`bi ${dir.icon}`} />
                          {dir.text}
                        </span>
                        <span className={`badge rounded-pill text-uppercase ${severityBadgeClass(alert.severity)}`}>
                          {alert.severity || 'info'}
                        </span>
                      </div>
                      <div className="small fw-semibold text-dark">
                        {alert.personName || 'Visitor'}
                      </div>
                      <div className="text-secondary" style={{ fontSize: '0.78rem' }}>
                        {alert.zoneName || alert.zoneId} &middot; {alert.siteName || alert.siteId}
                      </div>
                      <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                        {alert.ts ? new Date(alert.ts).toLocaleTimeString() : 'Just now'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
}
