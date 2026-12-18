import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchSites } from '../services/api';
import { useAuth } from './AuthContext';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [sitesLoading, setSitesLoading] = useState(false);
  const [sitesError, setSitesError] = useState('');
  const [rangePreset, setRangePreset] = useState('today');
  const [customDate, setCustomDate] = useState(() => new Date().toISOString().slice(0, 10));

  const loadSites = useCallback(async () => {
    if (!isAuthenticated) return;
    setSitesLoading(true);
    setSitesError('');
    try {
      const list = await fetchSites();
      const normalized = Array.isArray(list) ? list : [];
      setSites(normalized);
      setSelectedSiteId((prev) => {
        if (prev && normalized.some((s) => s.siteId === prev)) return prev;
        return normalized[0]?.siteId || '';
      });
    } catch (err) {
      setSitesError(err.message || 'Unable to load sites.');
    } finally {
      setSitesLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSites([]);
      setSelectedSiteId('');
      setSitesError('');
      return;
    }
    loadSites();
  }, [isAuthenticated, loadSites]);

  const selectedSite = useMemo(
    () => sites.find((s) => s.siteId === selectedSiteId) || null,
    [sites, selectedSiteId]
  );

  const value = useMemo(
    () => ({
      sites,
      selectedSiteId,
      selectedSite,
      setSelectedSiteId,
      sitesLoading,
      sitesError,
      reloadSites: loadSites,
      rangePreset,
      setRangePreset,
      customDate,
      setCustomDate,
    }),
    [
      sites,
      selectedSiteId,
      selectedSite,
      sitesLoading,
      sitesError,
      loadSites,
      rangePreset,
      customDate,
    ]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
