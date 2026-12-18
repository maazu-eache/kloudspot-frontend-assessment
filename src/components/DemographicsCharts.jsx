import { useMemo } from 'react';
import { Card, Col, Row, Spinner } from 'react-bootstrap';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import { formatBucketLabel } from '../utils/dateUtils';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function DemographicsCharts({ buckets = [], liveGenderCount, loading }) {
  const timelineData = useMemo(() => {
    const labels = buckets.map((b) => formatBucketLabel(b));
    return {
      labels,
      datasets: [
        {
          label: 'Male',
          data: buckets.map((b) => Number(b.male ?? 0)),
          borderColor: '#006699',
          backgroundColor: 'rgba(0, 102, 153, 0.14)',
          borderWidth: 2.25,
          tension: 0.35,
          pointRadius: buckets.length > 36 ? 0 : 2.5,
          pointHoverRadius: 5,
        },
        {
          label: 'Female',
          data: buckets.map((b) => Number(b.female ?? 0)),
          borderColor: '#0ea5e9',
          backgroundColor: 'rgba(14, 165, 233, 0.14)',
          borderWidth: 2.25,
          tension: 0.35,
          pointRadius: buckets.length > 36 ? 0 : 2.5,
          pointHoverRadius: 5,
        },
      ],
    };
  }, [buckets]);

  const timelineOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { usePointStyle: true, boxWidth: 8, font: { size: 12 } },
        },
        tooltip: {
          backgroundColor: '#0b1528',
          padding: 10,
          cornerRadius: 8,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 8,
            color: '#64748b',
            font: { size: 11 },
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: '#f1f5f9' },
          ticks: { color: '#64748b', font: { size: 11 } },
        },
      },
    }),
    []
  );

  const summaryTotals = useMemo(() => {
    if (
      liveGenderCount &&
      (Number(liveGenderCount.male) > 0 || Number(liveGenderCount.female) > 0)
    ) {
      return {
        male: Number(liveGenderCount.male || 0),
        female: Number(liveGenderCount.female || 0),
        sourceLabel: 'Live Snapshot',
      };
    }

    const totalMale = buckets.reduce((acc, b) => acc + Number(b.male || 0), 0);
    const totalFemale = buckets.reduce((acc, b) => acc + Number(b.female || 0), 0);
    return {
      male: Number(totalMale.toFixed(1)),
      female: Number(totalFemale.toFixed(1)),
      sourceLabel: 'Period Aggregate',
    };
  }, [buckets, liveGenderCount]);

  const totalCount = summaryTotals.male + summaryTotals.female;
  const malePct = totalCount > 0 ? Math.round((summaryTotals.male / totalCount) * 100) : 0;
  const femalePct = totalCount > 0 ? 100 - malePct : 0;

  const pieData = useMemo(
    () => ({
      labels: ['Male', 'Female'],
      datasets: [
        {
          data: [summaryTotals.male, summaryTotals.female],
          backgroundColor: ['#006699', '#0ea5e9'],
          borderWidth: 0,
          hoverOffset: 4,
        },
      ],
    }),
    [summaryTotals]
  );

  const pieOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0b1528',
          padding: 10,
          cornerRadius: 8,
        },
      },
    }),
    []
  );

  return (
    <Row className="g-3">
      <Col lg={8}>
        <Card className="dashboard-card h-100">
          <Card.Body className="p-3 p-xl-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h6 className="fw-bold mb-0">Demographics Timeline</h6>
                <div className="text-secondary small">Male vs Female presence over time</div>
              </div>
              {loading && <Spinner animation="border" size="sm" variant="secondary" />}
            </div>

            <div style={{ height: 270 }}>
              {!loading && buckets.length === 0 ? (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-secondary small">
                  <i className="bi bi-graph-up fs-2 opacity-50 mb-2" />
                  No demographic timeline data for this period.
                </div>
              ) : (
                <Line data={timelineData} options={timelineOptions} />
              )}
            </div>
          </Card.Body>
        </Card>
      </Col>

      <Col lg={4}>
        <Card className="dashboard-card h-100">
          <Card.Body className="p-3 p-xl-4 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center justify-content-between mb-1">
                <h6 className="fw-bold mb-0">Gender Split</h6>
                <span className="badge rounded-pill badge-soft-primary fw-normal">
                  {summaryTotals.sourceLabel}
                </span>
              </div>
              <div className="text-secondary small mb-3">Distribution ratio</div>
            </div>

            <div style={{ height: 180 }} className="position-relative my-1">
              {totalCount === 0 ? (
                <div className="h-100 d-flex align-items-center justify-content-center text-secondary small">
                  No demographic data
                </div>
              ) : (
                <Doughnut data={pieData} options={pieOptions} />
              )}
            </div>

            <div className="mt-3 pt-2 border-top d-flex justify-content-around text-center">
              <div>
                <div className="small text-secondary d-flex align-items-center justify-content-center gap-1">
                  <span
                    className="rounded-circle d-inline-block"
                    style={{ width: 8, height: 8, backgroundColor: '#006699' }}
                  />
                  Male
                </div>
                <div className="fw-bold fs-5">{malePct}%</div>
              </div>
              <div className="vr" />
              <div>
                <div className="small text-secondary d-flex align-items-center justify-content-center gap-1">
                  <span
                    className="rounded-circle d-inline-block"
                    style={{ width: 8, height: 8, backgroundColor: '#0ea5e9' }}
                  />
                  Female
                </div>
                <div className="fw-bold fs-5">{femalePct}%</div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}
