import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { createCrowdSocket } from '../services/socket';

const SocketContext = createContext(null);

const MAX_ALERTS = 60;

export function SocketProvider({ children }) {
  const { isAuthenticated, token } = useAuth();
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  // Map of siteId -> { siteOccupancy, genderCount, zones: { [zoneId]: zoneOccupancy }, ts }
  const [liveBySite, setLiveBySite] = useState({});
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      setAlerts([]);
      setUnreadCount(0);
      setLiveBySite({});
      return undefined;
    }

    const socket = createCrowdSocket(token);
    socketRef.current = socket;

    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);

    const handleAlert = (payload) => {
      if (!payload) return;
      setAlerts((prev) => {
        const entry = {
          ...payload,
          id: payload.eventId || `${payload.ts || Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        };
        return [entry, ...prev].slice(0, MAX_ALERTS);
      });
      setUnreadCount((count) => Math.min(count + 1, 99));
    };

    const handleLiveOccupancy = (payload) => {
      if (!payload?.siteId) return;
      setLiveBySite((prev) => {
        const existing = prev[payload.siteId] || { zones: {} };
        const updatedZones = { ...existing.zones };
        if (payload.zoneId !== undefined && payload.zoneOccupancy !== undefined) {
          updatedZones[payload.zoneId] = payload.zoneOccupancy;
        }
        return {
          ...prev,
          [payload.siteId]: {
            siteOccupancy: payload.siteOccupancy ?? existing.siteOccupancy,
            genderCount: payload.genderCount ?? existing.genderCount,
            zones: updatedZones,
            ts: payload.ts || Date.now(),
          },
        };
      });
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('alert', handleAlert);
    socket.on('live_occupancy', handleLiveOccupancy);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('alert', handleAlert);
      socket.off('live_occupancy', handleLiveOccupancy);
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [isAuthenticated, token]);

  const markAlertsRead = useCallback(() => {
    setUnreadCount(0);
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
    setUnreadCount(0);
  }, []);

  const value = useMemo(
    () => ({
      connected,
      alerts,
      unreadCount,
      liveBySite,
      markAlertsRead,
      clearAlerts,
    }),
    [connected, alerts, unreadCount, liveBySite, markAlertsRead, clearAlerts]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useCrowdSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useCrowdSocket must be used inside SocketProvider');
  }
  return ctx;
}
