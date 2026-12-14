import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  Crown,
  HelpCircle,
  MapPin,
  RefreshCw,
  RotateCcw,
  Route as RouteIcon,
  ShieldAlert,
} from 'lucide-react';
import { useRoutes } from '../context/RoutesContext';
import {
  calculateWalkingMinutes,
  getRouteRecommendation,
  RouteStatus,
  SAMPLE_SCENARIOS,
  WALKING_SPEED_KMH,
} from '../data/routesData';
import { StatusBadge } from '../components/StatusBadge';

const STATUS_OPTIONS: RouteStatus[] = ['Clear', 'Waterlogged/Blocked', 'Unknown'];

export function RouteCheckerPage() {
  const {
    routes,
    recommendation,
    lastUpdatedLabel,
    updateRouteStatus,
    simulateRainReports,
    resetToDefault,
    applyScenarioStatuses,
  } = useRoutes();

  // Controls which scenario is shown in the "Sample Input -> Output" demo panel.
  // 'live' mirrors the real route cards above; preset IDs let presenters test edge cases cleanly.
  const [selectedSampleId, setSelectedSampleId] = useState<string>('live');

  const activeSampleRoutes =
    selectedSampleId === 'live'
      ? routes
      : routes.map((r) => {
          const scenario = SAMPLE_SCENARIOS.find((s) => s.id === selectedSampleId);
          return scenario ? { ...r, status: scenario.statuses[r.id] } : r;
        });

  const activeSampleOutput = getRouteRecommendation(activeSampleRoutes);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-8">
      {/* Page Header & Action Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            Route Checker · {lastUpdatedLabel}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Check Walking Routes After Rain
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Simulate incoming rain reports or manually update any route status below. DryPath recommends the shortest route marked Clear (walking speed assumed at {WALKING_SPEED_KMH} km/h).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={simulateRainReports}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Simulate rain reports</span>
          </button>

          <button
            type="button"
            onClick={resetToDefault}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset default</span>
          </button>
        </div>
      </div>

      {/* Primary Recommendation Banner */}
      <section
        aria-live="polite"
        className={`rounded-xl border p-6 ${
          recommendation.outcomeType === 'recommended'
            ? 'bg-emerald-50/70 border-emerald-200'
            : recommendation.outcomeType === 'all-blocked'
            ? 'bg-red-50/80 border-red-200'
            : 'bg-amber-50/80 border-amber-200'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              {recommendation.outcomeType === 'recommended' && (
                <>
                  <Crown className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-800">Recommended Safe Route</span>
                </>
              )}
              {recommendation.outcomeType === 'all-blocked' && (
                <>
                  <ShieldAlert className="h-4 w-4 text-red-700" aria-hidden="true" />
                  <span className="text-red-800">Travel Safety Hold</span>
                </>
              )}
              {recommendation.outcomeType === 'unknown-only' && (
                <>
                  <HelpCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                  <span className="text-amber-900">Insufficient Clear Data</span>
                </>
              )}
            </div>

            <h2 className="text-2xl font-bold text-slate-900">{recommendation.headline}</h2>
            <p className="text-sm sm:text-base text-slate-700">{recommendation.message}</p>

            {/* Partial Unknown Warning when a Clear route exists alongside Unknown routes */}
            {recommendation.warningMessage && (
              <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-sm text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{recommendation.warningMessage}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <MapPin className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>View on Map</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Predefined Route Cards */}
      <section aria-label="Route options">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {routes.map((route) => {
            const isRecommended = recommendation.recommendedRoute?.id === route.id;
            const walkingMinutes = calculateWalkingMinutes(route.distanceKm);

            return (
              <article
                key={route.id}
                className={`bg-white rounded-xl border p-6 flex flex-col justify-between gap-6 transition-colors ${
                  isRecommended
                    ? 'border-emerald-500 ring-1 ring-emerald-500/20'
                    : 'border-slate-200'
                }`}
              >
                <div className="space-y-4">
                  {/* Card Header: leads directly with route title, no pill sandwich */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-slate-500">{route.code}</div>
                      <h3 className="text-lg font-bold text-slate-900 mt-0.5">{route.name}</h3>
                    </div>

                    {isRecommended && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap shrink-0">
                        <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Recommended</span>
                      </span>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div>
                    <StatusBadge status={route.status} />
                  </div>

                  {/* Distance & Walking Time Metrics */}
                  <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-100">
                    <div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <RouteIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Distance</span>
                      </div>
                      <div className="text-xl font-bold text-slate-900 tabular-nums font-[var(--font-mono)] mt-0.5">
                        {route.distanceKm.toFixed(1)} km
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Est. Time</span>
                      </div>
                      <div className="text-xl font-bold text-slate-900 tabular-nums font-[var(--font-mono)] mt-0.5">
                        {walkingMinutes} min
                      </div>
                    </div>
                  </div>

                  {/* Terrain & Elevation Context */}
                  <div className="space-y-1 text-sm text-slate-600">
                    <p>{route.terrainNote}</p>
                    <p className="text-xs text-slate-500">
                      Watchpoint: {route.hazardSpot} · {route.elevationNote}
                    </p>
                  </div>
                </div>

                {/* Manual Status Dropdown Control */}
                <div className="pt-2">
                  <label
                    htmlFor={`status-select-${route.id}`}
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Update status manually
                  </label>
                  <select
                    id={`status-select-${route.id}`}
                    value={route.status}
                    onChange={(e) => updateRouteStatus(route.id, e.target.value as RouteStatus)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 cursor-pointer"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Sample Input -> Output Demo Panel (required for hackathon presentation) */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Sample Input → Output Demo Panel
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Inspect the exact route input array and the recommendation produced by our algorithm, or switch between preset demo edge cases.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSelectedSampleId('live')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                selectedSampleId === 'live'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Live State
            </button>
            {SAMPLE_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setSelectedSampleId(scenario.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedSampleId === scenario.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {scenario.label.split(':')[0]}
              </button>
            ))}
          </div>
        </div>

        {selectedSampleId !== 'live' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
            <div className="text-sm text-slate-700">
              <span className="font-semibold text-slate-900">
                {SAMPLE_SCENARIOS.find((s) => s.id === selectedSampleId)?.label}:{' '}
              </span>
              {SAMPLE_SCENARIOS.find((s) => s.id === selectedSampleId)?.description}
            </div>
            <button
              type="button"
              onClick={() => {
                const scenario = SAMPLE_SCENARIOS.find((s) => s.id === selectedSampleId);
                if (scenario) {
                  applyScenarioStatuses(scenario.statuses);
                  setSelectedSampleId('live');
                }
              }}
              className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Apply to Live App
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sample Input Column */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Sample Input (3 Predefined Routes)
            </div>
            <pre className="bg-slate-950 text-slate-100 rounded-lg p-4 text-xs sm:text-sm overflow-x-auto font-[var(--font-mono)] leading-relaxed">
{JSON.stringify(
  activeSampleRoutes.map((r) => ({
    route: r.code,
    name: r.name,
    distanceKm: r.distanceKm,
    status: r.status,
  })),
  null,
  2
)}
            </pre>
          </div>

          {/* Produced Output Column */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Algorithm Output (5 km/h Walking Speed)
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4 h-full flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-xs text-slate-500">
                  1. Clear routes found:{' '}
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {activeSampleOutput.clearRoutes.length}
                  </span>{' '}
                  · Blocked:{' '}
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {activeSampleOutput.blockedRoutes.length}
                  </span>{' '}
                  · Unknown:{' '}
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {activeSampleOutput.unknownRoutes.length}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <div className="text-xs text-slate-500">Decision</div>
                  <div className="text-lg font-bold text-slate-900 mt-0.5">
                    {activeSampleOutput.headline}
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{activeSampleOutput.message}</p>
                </div>

                {activeSampleOutput.warningMessage && (
                  <div className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    {activeSampleOutput.warningMessage}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200 text-xs text-slate-600 font-[var(--font-mono)]">
                {activeSampleOutput.recommendedRoute
                  ? `recommendedRoute = "${activeSampleOutput.recommendedRoute.code}" (${activeSampleOutput.recommendedRoute.distanceKm} km -> ${calculateWalkingMinutes(
                      activeSampleOutput.recommendedRoute.distanceKm
                    )} min)`
                  : `recommendedRoute = null (${activeSampleOutput.outcomeType})`}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
