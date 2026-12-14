import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  FloodReport,
  generateSimulatedStatuses,
  INITIAL_FLOOD_REPORTS,
  INITIAL_ROUTES,
  RainCondition,
  RecommendationResult,
  RouteStatus,
  WalkingRoute,
  getRouteRecommendation,
} from '../data/routesData';

// LocalStorage keys so route statuses, rain condition, and reports stay synced across pages and reloads.
const STORAGE_ROUTES_KEY = 'drypath_routes_v1';
const STORAGE_RAIN_KEY = 'drypath_rain_condition_v1';
const STORAGE_REPORTS_KEY = 'drypath_flood_reports_v1';

interface RoutesContextValue {
  routes: WalkingRoute[];
  recommendation: RecommendationResult;
  rainCondition: RainCondition;
  floodReports: FloodReport[];
  lastUpdatedLabel: string;
  updateRouteStatus: (routeId: WalkingRoute['id'], newStatus: RouteStatus) => void;
  simulateRainReports: () => void;
  resetToDefault: () => void;
  applyScenarioStatuses: (statuses: Record<WalkingRoute['id'], RouteStatus>) => void;
  setRainCondition: (condition: RainCondition, syncRoutes?: boolean) => void;
  submitFloodReport: (report: Omit<FloodReport, 'id' | 'timestamp'>) => void;
  clearCustomReports: () => void;
}

const RoutesContext = createContext<RoutesContextValue | undefined>(undefined);

/**
 * Safely reads saved routes from localStorage.
 * If nothing is saved yet (or JSON is invalid), returns INITIAL_ROUTES.
 */
function loadSavedRoutes(): WalkingRoute[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_ROUTES_KEY);
    if (!raw) return INITIAL_ROUTES;
    const parsed = JSON.parse(raw) as WalkingRoute[];
    if (Array.isArray(parsed) && parsed.length === 3) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  return INITIAL_ROUTES;
}

function loadSavedRainCondition(): RainCondition {
  try {
    const raw = window.localStorage.getItem(STORAGE_RAIN_KEY);
    if (raw === 'Heavy Rain' || raw === 'Light Rain' || raw === 'Clear') {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'Heavy Rain';
}

function loadSavedReports(): FloodReport[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_REPORTS_KEY);
    if (!raw) return INITIAL_FLOOD_REPORTS;
    const parsed = JSON.parse(raw) as FloodReport[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return INITIAL_FLOOD_REPORTS;
}

export function RoutesProvider({ children }: { children: React.ReactNode }) {
  const [routes, setRoutes] = useState<WalkingRoute[]>(loadSavedRoutes);
  const [rainCondition, setRainConditionState] = useState<RainCondition>(loadSavedRainCondition);
  const [floodReports, setFloodReports] = useState<FloodReport[]>(loadSavedReports);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>('Synced across pages');

  // Whenever routes change, save them to localStorage automatically.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ROUTES_KEY, JSON.stringify(routes));
    } catch {
      // Ignore quota errors
    }
  }, [routes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_RAIN_KEY, rainCondition);
    } catch {
      // Ignore quota errors
    }
  }, [rainCondition]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(floodReports));
    } catch {
      // Ignore quota errors
    }
  }, [floodReports]);

  // Compute the current recommendation automatically whenever routes change.
  const recommendation = useMemo(() => getRouteRecommendation(routes), [routes]);

  // Update a single route's status manually (from dropdowns on Checker, Map, or Compare pages).
  const updateRouteStatus = (routeId: WalkingRoute['id'], newStatus: RouteStatus) => {
    setRoutes((prev) =>
      prev.map((route) => (route.id === routeId ? { ...route, status: newStatus } : route))
    );
    setLastUpdatedLabel(`Updated ${routeId.replace('-', ' ').toUpperCase()} just now`);
  };

  // Randomly simulate fresh rain reports for all 3 routes.
  const simulateRainReports = () => {
    setRoutes((prev) => generateSimulatedStatuses(prev));
    setLastUpdatedLabel('Simulated new rain reports');
  };

  // Apply a preset demo scenario (used by the Sample Input -> Output panel).
  const applyScenarioStatuses = (statuses: Record<WalkingRoute['id'], RouteStatus>) => {
    setRoutes((prev) =>
      prev.map((route) => ({
        ...route,
        status: statuses[route.id] ?? route.status,
      }))
    );
    setLastUpdatedLabel('Loaded preset scenario');
  };

  // Reset routes back to the starting default values.
  const resetToDefault = () => {
    setRoutes(INITIAL_ROUTES);
    setRainConditionState('Heavy Rain');
    setLastUpdatedLabel('Reset to default rain scenario');
  };

  // Update rain weather mode; optionally adjust route statuses to match realistic weather.
  const setRainCondition = (condition: RainCondition, syncRoutes = false) => {
    setRainConditionState(condition);
    if (syncRoutes) {
      if (condition === 'Clear') {
        setRoutes((prev) => prev.map((r) => ({ ...r, status: 'Clear' })));
      } else if (condition === 'Light Rain') {
        setRoutes((prev) =>
          prev.map((r) => ({
            ...r,
            status: r.id === 'route-a' ? 'Unknown' : 'Clear',
          }))
        );
      } else {
        setRoutes((prev) =>
          prev.map((r) => ({
            ...r,
            status: r.id === 'route-a' ? 'Waterlogged/Blocked' : 'Clear',
          }))
        );
      }
      setLastUpdatedLabel(`Weather set to ${condition}`);
    }
  };

  // Add a simulated waterlogged spot report and update the affected route if selected.
  const submitFloodReport = (report: Omit<FloodReport, 'id' | 'timestamp'>) => {
    const newReport: FloodReport = {
      ...report,
      id: `rep-${Date.now()}`,
      timestamp: 'Just now',
    };
    setFloodReports((prev) => [newReport, ...prev]);

    if (report.relatedRouteId !== 'other') {
      const mappedStatus: RouteStatus =
        report.severity === 'Knee-deep / Impassable'
          ? 'Waterlogged/Blocked'
          : report.severity === 'Draining / Unknown'
          ? 'Unknown'
          : 'Clear';

      updateRouteStatus(report.relatedRouteId, mappedStatus);
    }
    setLastUpdatedLabel('New spot report logged');
  };

  const clearCustomReports = () => {
    setFloodReports(INITIAL_FLOOD_REPORTS);
  };

  return (
    <RoutesContext.Provider
      value={{
        routes,
        recommendation,
        rainCondition,
        floodReports,
        lastUpdatedLabel,
        updateRouteStatus,
        simulateRainReports,
        resetToDefault,
        applyScenarioStatuses,
        setRainCondition,
        submitFloodReport,
        clearCustomReports,
      }}
    >
      {children}
    </RoutesContext.Provider>
  );
}

export function useRoutes() {
  const ctx = useContext(RoutesContext);
  if (!ctx) {
    throw new Error('useRoutes must be used inside a RoutesProvider');
  }
  return ctx;
}
