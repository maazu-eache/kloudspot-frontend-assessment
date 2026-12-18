import { useMemo } from 'react';
import { Card, Spinner } from 'react-bootstrap';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatBucketLabel } from '../utils/dateUtils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function OccupancyChart({ buckets = [], timezone, loading }) {
  const peakInfo = useMemo(() => {
    if (!buckets.length) return null;
    let maxBucket = buckets[0];
    for (const b of buckets) {
      if (Number(b.avg ?? 0) > Number(maxBucket.avg ?? 0)) {
        maxBucket = b;
      }
    }
    return {
      value: Math.round(Number(maxBucket.avg ?? 0)),
      label: formatBucketLabel(maxBucket),
    };
  }, [buckets]);

  const chartData = useMemo(() => {
    const labels = buckets.map((b) => formatBucketLabel(b));
    const values = buckets.map((b) => Number(b.avg ?? 0));

    return {
      labels,
      datasets: [
        {
          label: 'Avg Occupancy',
          data: values,
          borderColor: '#006699',
          backgroundColor: (context) => {
            const { chart } = context;
            const { ctx, chartArea } = chart;
            if (!chartArea) return 'rgba(0, 102, 153, 0.14)';
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(0, 102, 153, 0.25)');
            gradient.addColorStop(1, 'rgba(0, 102, 153, 0.01)');
            return gradient;
          },
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: buckets.length > 36 ? 0 : 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#006699',
        },
      ],
    };
  }, [buckets]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: '#0b1528',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => ` Occupancy: ${Number(ctx.parsed.y).toFixed(1)} people`,
          },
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
          ticks: {
            color: '#64748b',
            font: { size: 11 },
          },
        },
      },
    }),
    []
  );

  return (
    <Card className="dashboard-card h-100">
      <Card.Body className="p-3 p-xl-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <h6 className="fw-bold mb-0">Overall Occupancy Timeline</h6>
            <div className="text-secondary small">
              Hourly average crowd presence{timezone ? ` (${timezone})` : ''}
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {peakInfo && (
              <span className="badge rounded-pill badge-soft-primary px-3 py-1">
                Peak: {peakInfo.value} ({peakInfo.label})
              </span>
            )}
            {loading && <Spinner animation="border" size="sm" variant="secondary" />}
          </div>
        </div>

        <div style={{ height: 295 }}>
          {!loading && buckets.length === 0 ? (
            <div className="h-100 d-flex flex-column align-items-center justify-content-center text-secondary small">
              <i className="bi bi-bar-chart fs-2 opacity-50 mb-2" />
              No occupancy buckets recorded for this period.
            </div>
          ) : (
            <Line data={chartData} options={options} />
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
