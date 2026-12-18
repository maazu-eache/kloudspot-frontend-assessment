import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  InputGroup,
  Pagination,
  Row,
  Spinner,
  Table,
} from 'react-bootstrap';
import { fetchEntryExit } from '../services/api';
import { useSite } from '../context/SiteContext';
import { formatDwellDuration, formatTimestamp, getRangeBounds } from '../utils/dateUtils';
import CustomSelect from '../components/CustomSelect';

function severitySoftClass(severity) {
  const s = String(severity || '').toLowerCase();
  if (s === 'high') return 'badge-soft-high';
  if (s === 'medium') return 'badge-soft-medium';
  return 'badge-soft-low';
}

function genderBadge(gender) {
  const g = String(gender || '').toLowerCase();
  if (g === 'male') {
    return (
      <span className="badge rounded-pill badge-soft-primary text-capitalize">
        Male
      </span>
    );
  }
  if (g === 'female') {
    return (
      <span className="badge rounded-pill badge-soft-low text-capitalize">
        Female
      </span>
    );
  }
  return (
    <Badge bg="secondary" className="text-capitalize rounded-pill">
      {gender || 'Unknown'}
    </Badge>
  );
}

function getInitials(name) {
  if (!name) return 'VS';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function EntriesPage() {
  const { selectedSiteId, selectedSite, rangePreset, customDate } = useSite();

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState({ totalRecords: 0, totalPages: 1 });

  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const rangeBounds = useMemo(
    () => getRangeBounds(rangePreset, customDate),
    [rangePreset, customDate]
  );

  useEffect(() => {
    setPageNumber(1);
  }, [selectedSiteId, rangePreset, customDate, pageSize]);

  const loadEntries = useCallback(async () => {
    if (!selectedSiteId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchEntryExit({
        siteId: selectedSiteId,
        fromUtc: rangeBounds.fromUtc,
        toUtc: rangeBounds.toUtc,
        pageSize,
        pageNumber,
      });

      setRecords(Array.isArray(res?.records) ? res.records : []);
      setMeta({
        totalRecords: Number(res?.totalRecords ?? 0),
        totalPages: Math.max(1, Number(res?.totalPages ?? 1)),
      });
    } catch (err) {
      setError(err.message || 'Failed to load crowd entry records.');
    } finally {
      setLoading(false);
    }
  }, [selectedSiteId, rangeBounds, pageSize, pageNumber]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (q) {
        const nameMatch = String(rec.personName || '').toLowerCase().includes(q);
        const zoneMatch = String(rec.zoneName || '').toLowerCase().includes(q);
        if (!nameMatch && !zoneMatch) return false;
      }
      if (genderFilter !== 'all' && String(rec.gender || '').toLowerCase() !== genderFilter) {
        return false;
      }
      const isInside = rec.exitUtc === null || rec.exitUtc === undefined;
      if (statusFilter === 'inside' && !isInside) return false;
      if (statusFilter === 'exited' && isInside) return false;
      return true;
    });
  }, [records, searchQuery, genderFilter, statusFilter]);

  const pageStats = useMemo(() => {
    let insideCount = 0;
    let dwellSum = 0;
    let dwellCount = 0;
    for (const r of records) {
      if (r.exitUtc === null || r.exitUtc === undefined) {
        insideCount += 1;
      } else if (r.dwellMinutes !== null && r.dwellMinutes !== undefined) {
        dwellSum += Number(r.dwellMinutes);
        dwellCount += 1;
      }
    }
    return {
      insideCount,
      avgPageDwell: dwellCount > 0 ? dwellSum / dwellCount : null,
    };
  }, [records]);

  const paginationItems = useMemo(() => {
    const total = meta.totalPages;
    const current = pageNumber;
    const delta = 2;
    const pages = [];
    for (let i = Math.max(1, current - delta); i <= Math.min(total, current + delta); i += 1) {
      pages.push(i);
    }
    return pages;
  }, [meta.totalPages, pageNumber]);

  const startIndex = meta.totalRecords === 0 ? 0 : (pageNumber - 1) * pageSize + 1;
  const endIndex = Math.min(pageNumber * pageSize, meta.totalRecords);

  return (
    <div className="d-flex flex-column gap-3">
      {/* Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <h4 className="fw-bold mb-0">Crowd Entries</h4>
          <div className="text-secondary small">
            Visit-level entry &amp; exit audit log for{' '}
            <span className="fw-semibold text-dark">{selectedSite?.name || 'selected site'}</span>
          </div>
        </div>

        <Button
          variant="light"
          size="sm"
          className="btn-surface d-inline-flex align-items-center gap-1"
          onClick={loadEntries}
          disabled={loading || !selectedSiteId}
        >
          <i className="bi bi-arrow-clockwise" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Summary Strip */}
      <Row className="g-3">
        <Col sm={4}>
          <Card className="dashboard-card">
            <Card.Body className="py-2 px-3 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Total Sessions</div>
                <div className="fw-bold fs-5 tabular-nums">{meta.totalRecords.toLocaleString()}</div>
              </div>
              <span className="kpi-icon-badge bg-brand-soft" style={{ width: 38, height: 38, fontSize: '1rem' }}>
                <i className="bi bi-journal-check" />
              </span>
            </Card.Body>
          </Card>
        </Col>
        <Col sm={4}>
          <Card className="dashboard-card">
            <Card.Body className="py-2 px-3 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Active Inside (Page)</div>
                <div className="fw-bold fs-5 tabular-nums text-success">{pageStats.insideCount}</div>
              </div>
              <span className="kpi-icon-badge badge-soft-success" style={{ width: 38, height: 38, fontSize: '1rem' }}>
                <i className="bi bi-person-check-fill" />
              </span>
            </Card.Body>
          </Card>
        </Col>
        <Col sm={4}>
          <Card className="dashboard-card">
            <Card.Body className="py-2 px-3 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-secondary" style={{ fontSize: '0.75rem' }}>Avg Dwell (Page)</div>
                <div className="fw-bold fs-5 tabular-nums">{formatDwellDuration(pageStats.avgPageDwell)}</div>
              </div>
              <span className="kpi-icon-badge badge-soft-medium" style={{ width: 38, height: 38, fontSize: '1rem' }}>
                <i className="bi bi-stopwatch" />
              </span>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {error && (
        <Alert variant="warning" className="d-flex align-items-center justify-content-between mb-0">
          <span>{error}</span>
          <Button size="sm" variant="outline-dark" onClick={loadEntries}>
            Retry
          </Button>
        </Alert>
      )}

      {/* Filter Toolbar */}
      <Card className="dashboard-card">
        <Card.Body className="p-3">
          <Row className="g-2 align-items-center">
            <Col lg={4}>
              <InputGroup size="sm">
                <InputGroup.Text className="bg-light">
                  <i className="bi bi-search text-secondary" />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search visitor or zone on this page..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <Button variant="outline-secondary" onClick={() => setSearchQuery('')}>
                    <i className="bi bi-x-lg" />
                  </Button>
                )}
              </InputGroup>
            </Col>

            <Col xs={12} sm={6} lg={4} className="d-flex justify-content-lg-center">
              <div className="segmented-filter w-100 w-sm-auto d-flex justify-content-between">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'inside', label: 'Still Inside' },
                  { id: 'exited', label: 'Exited' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`segmented-filter-btn flex-grow-1 ${statusFilter === opt.id ? 'active' : ''}`}
                    onClick={() => setStatusFilter(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </Col>

            <Col xs={6} sm={3} lg={2}>
              <CustomSelect
                ariaLabel="Filter by gender"
                iconClass="bi-people"
                value={genderFilter}
                onChange={setGenderFilter}
                minWidth={130}
                options={[
                  { value: 'all', label: 'All Genders' },
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                ]}
              />
            </Col>

            <Col xs={6} sm={3} lg={2}>
              <CustomSelect
                ariaLabel="Rows per page"
                iconClass="bi-list-ol"
                value={pageSize}
                onChange={(val) => setPageSize(Number(val))}
                minWidth={120}
                align="end"
                options={[
                  { value: 10, label: '10 / page' },
                  { value: 25, label: '25 / page' },
                  { value: 50, label: '50 / page' },
                  { value: 100, label: '100 / page' },
                ]}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Entries Table */}
      <Card className="dashboard-card overflow-hidden">
        <div className="table-responsive">
          <Table hover className="entries-table mb-0">
            <thead>
              <tr>
                <th className="ps-3">Visitor</th>
                <th>Gender</th>
                <th>Zone &amp; Security</th>
                <th>Entry Time</th>
                <th>Exit Time</th>
                <th className="pe-3 text-end">Dwell Time</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-secondary">
                    <Spinner animation="border" size="sm" className="me-2" />
                    Loading visit records...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-secondary">
                    <i className="bi bi-inbox fs-2 d-block opacity-50 mb-2" />
                    No matching visitor records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec, idx) => {
                  const isInside = rec.exitUtc === null || rec.exitUtc === undefined;
                  return (
                    <tr key={`${rec.personId || idx}-${rec.entryUtc || idx}`}>
                      <td className="ps-3">
                        <div className="d-flex align-items-center gap-2">
                          <span className="avatar-initials" style={{ width: 32, height: 32, fontSize: '0.72rem' }}>
                            {getInitials(rec.personName)}
                          </span>
                          <div className="min-w-0">
                            <div className="fw-semibold text-dark text-truncate">
                              {rec.personName || 'Unknown Visitor'}
                            </div>
                            {rec.personId && (
                              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                ID: {String(rec.personId).slice(0, 8)}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{genderBadge(rec.gender)}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                          <span className="text-dark fw-medium">{rec.zoneName || rec.zoneId || '—'}</span>
                          {rec.severity && (
                            <span
                              className={`badge rounded-pill text-uppercase ${severitySoftClass(
                                rec.severity
                              )}`}
                              style={{ fontSize: '0.66rem' }}
                            >
                              {rec.severity}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="text-secondary text-nowrap tabular-nums">
                        {formatTimestamp(rec.entryLocal, rec.entryUtc)}
                      </td>
                      <td className="text-nowrap tabular-nums">
                        {isInside ? (
                          <span className="badge rounded-pill badge-soft-success d-inline-flex align-items-center gap-1">
                            <i className="bi bi-circle-fill" style={{ fontSize: '0.45rem' }} />
                            Still Inside
                          </span>
                        ) : (
                          <span className="text-secondary">
                            {formatTimestamp(rec.exitLocal, rec.exitUtc)}
                          </span>
                        )}
                      </td>
                      <td className="pe-3 text-end text-nowrap tabular-nums">
                        {isInside ? (
                          <span className="badge rounded-pill badge-soft-primary">In progress</span>
                        ) : (
                          <span className="badge rounded-pill badge-soft-neutral">
                            {formatDwellDuration(rec.dwellMinutes)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </div>

        {/* Pagination Footer */}
        <Card.Footer className="bg-white border-top px-3 py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="small text-secondary">
            Showing <span className="fw-semibold text-dark">{startIndex}</span>–
            <span className="fw-semibold text-dark">{endIndex}</span> of{' '}
            <span className="fw-semibold text-dark">{meta.totalRecords.toLocaleString()}</span>{' '}
            records (Page {pageNumber} of {meta.totalPages})
          </div>

          <Pagination size="sm" className="mb-0 flex-wrap">
            <Pagination.First
              disabled={pageNumber <= 1 || loading}
              onClick={() => setPageNumber(1)}
            />
            <Pagination.Prev
              disabled={pageNumber <= 1 || loading}
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            />

            {paginationItems[0] > 1 && <Pagination.Ellipsis disabled />}
            {paginationItems.map((num) => (
              <Pagination.Item
                key={num}
                active={num === pageNumber}
                disabled={loading}
                onClick={() => setPageNumber(num)}
              >
                {num}
              </Pagination.Item>
            ))}
            {paginationItems[paginationItems.length - 1] < meta.totalPages && (
              <Pagination.Ellipsis disabled />
            )}

            <Pagination.Next
              disabled={pageNumber >= meta.totalPages || loading}
              onClick={() => setPageNumber((p) => Math.min(meta.totalPages, p + 1))}
            />
            <Pagination.Last
              disabled={pageNumber >= meta.totalPages || loading}
              onClick={() => setPageNumber(meta.totalPages)}
            />
          </Pagination>
        </Card.Footer>
      </Card>
    </div>
  );
}
