import { Link } from 'react-router-dom';
import {
  Crown,
  MapPin,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { useRoutes } from '../context/RoutesContext';
import {
  calculateWalkingMinutes,
  RouteStatus,
  WALKING_SPEED_KMH,
} from '../data/routesData';
import { StatusBadge } from '../components/StatusBadge';

const MAX_CHART_DISTANCE_KM = 2.6;

function getBarColorClass(status: RouteStatus): string {
  if (status === 'Clear') return 'bg-emerald-600';
  if (status === 'Waterlogged/Blocked') return 'bg-red-600';
  return 'bg-amber-500';
}

export function ComparePage() {
  const { routes, recommendation, updateRouteStatus, simulateRainReports } = useRoutes();

  // Compute each route's rank: Clear routes ranked 1, 2, 3 by shortest distance;
  // Unknown routes labeled "Verify"; Blocked routes labeled "Blocked".
  const rankedClearIds = recommendation.clearRoutes.map((r) => r.id);

  function getRouteRankLabel(routeId: string, status: RouteStatus): string {
    if (status === 'Waterlogged/Blocked') return 'Blocked';
    if (status === 'Unknown') return 'Unverified';
    const index = rankedClearIds.indexOf(routeId as typeof rankedClearIds[number]);
    if (index === 0) return '1st (Best)';
    if (index === 1) return '2nd';
    if (index === 2) return '3rd';
    return '—';
  }

  // Calculate extra minutes compared to shortest theoretical path (Route A = 1.2 km)
  const shortestPossibleKm = Math.min(...routes.map((r) => r.distanceKm));
  const recommended = recommendation.recommendedRoute;
  const detourMinutes = recommended
    ? calculateWalkingMinutes(recommended.distanceKm) -
      calculateWalkingMinutes(shortestPossibleKm)
    : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            Route Comparison · Assumed walking pace {WALKING_SPEED_KMH} km/h
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Compare Distance, Time &amp; Flood Status
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            See how much distance each alternative adds and why the shortest geographical path is excluded whenever an underpass floods.
          </p>
        </div>

        <button
          type="button"
          onClick={simulateRainReports}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Simulate rain reports</span>
        </button>
      </div>

      {/* Bar Chart Section */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Route Distance Bar Chart (km)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Bar colors match live route status: green is Clear, red is Waterlogged/Blocked, amber is Unknown.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
              Clear
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-red-600" />
              Blocked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
              Unknown
            </span>
          </div>
        </div>

        {/* Horizontal Proportional Bars with Scale Ticks */}
        <div className="space-y-5 pt-2">
          {routes.map((route) => {
            const widthPercent = Math.min(
              100,
              Math.round((route.distanceKm / MAX_CHART_DISTANCE_KM) * 100)
            );
            const isRecommended = recommended?.id === route.id;
            const mins = calculateWalkingMinutes(route.distanceKm);

            return (
              <div key={route.id} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-900">
                      {route.code}: {route.name}
                    </span>
                    {isRecommended && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2 py-0.5 text-xs font-semibold text-white">
                        <Crown className="h-3 w-3" aria-hidden="true" />
                        <span>Recommended</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-sm tabular-nums font-[var(--font-mono)]">
                    <span className="font-semibold text-slate-900">
                      {route.distanceKm.toFixed(1)} km
                    </span>
                    <span className="text-slate-500">({mins} min)</span>
                    <StatusBadge status={route.status} compact />
                  </div>
                </div>

                {/* Bar Track */}
                <div className="w-full h-8 bg-slate-100 rounded-lg overflow-hidden relative border border-slate-200/80">
                  <div
                    style={{ width: `${widthPercent}%` }}
                    className={`h-full rounded-l-lg transition-all duration-300 flex items-center justify-end pr-3 text-xs font-semibold text-white tabular-nums ${getBarColorClass(
                      route.status
                    )}`}
                  >
                    {route.distanceKm.toFixed(1)} km
                  </div>
                </div>
              </div>
            );
          })}

          {/* X-Axis Reference Ticks */}
          <div className="flex justify-between text-xs text-slate-400 font-[var(--font-mono)] tabular-nums pt-1 border-t border-slate-100">
            <span>0.0 km</span>
            <span>0.6 km</span>
            <span>1.3 km</span>
            <span>1.9 km</span>
            <span>2.6 km</span>
          </div>
        </div>

        {/* Tradeoff Callout */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {recommended ? (
            <div className="text-sm text-slate-700">
              <span className="font-semibold text-slate-900">
                Active Choice ({recommended.code}):{' '}
              </span>
              {detourMinutes === 0
                ? 'The shortest route is currently Clear—no flood detour needed.'
                : `Adds only +${detourMinutes} minutes compared to the flooded shortest road, keeping your walk safe and dry.`}
            </div>
          ) : (
            <div className="text-sm text-slate-700 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-red-600 shrink-0" aria-hidden="true" />
              <span>{recommendation.message}</span>
            </div>
          )}

          <Link
            to="/map"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>Inspect on Map</span>
          </Link>
        </div>
      </section>

      {/* Side-by-Side Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">
            Side-by-Side Comparison Table
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Change any route status directly in the table to see ranks recalculate immediately.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3.5 px-6">Rank</th>
                <th className="py-3.5 px-6">Route</th>
                <th className="py-3.5 px-6 text-right">Distance</th>
                <th className="py-3.5 px-6 text-right">Walk Time</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6">Change Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {routes.map((route) => {
                const isWinner = recommended?.id === route.id;
                const rankLabel = getRouteRankLabel(route.id, route.status);
                const mins = calculateWalkingMinutes(route.distanceKm);

                return (
                  <tr
                    key={route.id}
                    className={
                      isWinner ? 'bg-emerald-50/40' : 'hover:bg-slate-50/70 transition-colors'
                    }
                  >
                    <td className="py-4 px-6 font-semibold whitespace-nowrap">
                      {isWinner ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700">
                          <Crown className="h-4 w-4" aria-hidden="true" />
                          <span>{rankLabel}</span>
                        </span>
                      ) : (
                        <span className="text-slate-600">{rankLabel}</span>
                      )}
                    </td>

                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">
                        {route.code} · {route.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{route.terrainNote}</div>
                    </td>

                    <td className="py-4 px-6 text-right font-semibold text-slate-900 tabular-nums font-[var(--font-mono)] whitespace-nowrap">
                      {route.distanceKm.toFixed(1)} km
                    </td>

                    <td className="py-4 px-6 text-right text-slate-700 tabular-nums font-[var(--font-mono)] whitespace-nowrap">
                      {mins} min
                    </td>

                    <td className="py-4 px-6 whitespace-nowrap">
                      <StatusBadge status={route.status} compact />
                    </td>

                    <td className="py-4 px-6 whitespace-nowrap">
                      <select
                        aria-label={`Status for ${route.code}`}
                        value={route.status}
                        onChange={(e) =>
                          updateRouteStatus(route.id, e.target.value as RouteStatus)
                        }
                        className="h-9 px-2.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                      >
                        <option value="Clear">Clear</option>
                        <option value="Waterlogged/Blocked">Waterlogged/Blocked</option>
                        <option value="Unknown">Unknown</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
