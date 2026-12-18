export const RANGE_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: '24h', label: 'Last 24 Hours' },
  { id: '7d', label: 'Last 7 Days' },
];

export function getRangeBounds(presetId, customDateStr = '') {
  const now = Date.now();

  if (presetId === 'custom' && customDateStr) {
    const start = new Date(`${customDateStr}T00:00:00`);
    const end = new Date(`${customDateStr}T23:59:59.999`);
    const fromUtc = start.getTime();
    const toUtc = Math.min(end.getTime(), now);
    const span = Math.max(toUtc - fromUtc, 60 * 60 * 1000);
    return {
      fromUtc,
      toUtc,
      prevFromUtc: fromUtc - 24 * 3600 * 1000,
      prevToUtc: fromUtc - 24 * 3600 * 1000 + span,
      comparisonLabel: 'vs previous day',
    };
  }

  if (presetId === '7d') {
    const span = 7 * 24 * 3600 * 1000;
    const toUtc = now;
    const fromUtc = toUtc - span;
    return {
      fromUtc,
      toUtc,
      prevFromUtc: fromUtc - span,
      prevToUtc: fromUtc,
      comparisonLabel: 'vs prior 7 days',
    };
  }

  if (presetId === '24h') {
    const span = 24 * 3600 * 1000;
    const toUtc = now;
    const fromUtc = toUtc - span;
    return {
      fromUtc,
      toUtc,
      prevFromUtc: fromUtc - span,
      prevToUtc: fromUtc,
      comparisonLabel: 'vs prior 24h',
    };
  }

  // Default: Today (local midnight to now, compared against same elapsed window yesterday)
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const fromUtc = startOfToday.getTime();
  const toUtc = Math.max(now, fromUtc + 60 * 1000);
  const elapsed = toUtc - fromUtc;
  const oneDay = 24 * 3600 * 1000;

  return {
    fromUtc,
    toUtc,
    prevFromUtc: fromUtc - oneDay,
    prevToUtc: fromUtc - oneDay + elapsed,
    comparisonLabel: 'vs yesterday',
  };
}

export function computePercentDelta(currentVal, previousVal) {
  const cur = Number(currentVal);
  const prev = Number(previousVal);
  if (!Number.isFinite(cur) || !Number.isFinite(prev) || prev === 0) {
    return null;
  }
  const pct = ((cur - prev) / prev) * 100;
  return Number(pct.toFixed(1));
}

export function formatDwellDuration(minutes) {
  if (minutes === null || minutes === undefined || Number.isNaN(Number(minutes))) {
    return '—';
  }
  const num = Number(minutes);
  if (num < 1) {
    return `${Math.round(num * 60)}s`;
  }
  const wholeMins = Math.floor(num);
  const secs = Math.round((num - wholeMins) * 60);
  if (secs === 0) {
    return `${wholeMins}m`;
  }
  return `${wholeMins}m ${secs}s`;
}

export function formatBucketLabel(bucket) {
  if (bucket?.local) {
    // Expected format e.g. "17/12/2026 09:00:00"
    const parts = String(bucket.local).split(' ');
    if (parts.length >= 2) {
      const dateParts = parts[0].split('/');
      const timePart = parts[1].slice(0, 5);
      if (dateParts.length >= 2) {
        return `${dateParts[0]}/${dateParts[1]} ${timePart}`;
      }
      return timePart;
    }
    return bucket.local;
  }
  if (bucket?.utc) {
    return new Date(bucket.utc).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return '';
}

export function formatTimestamp(localStr, utcMs) {
  if (localStr) {
    return localStr;
  }
  if (utcMs) {
    return new Date(utcMs).toLocaleString();
  }
  return '—';
}
