import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  HelpCircle,
  RefreshCw,
  Route as RouteIcon,
} from 'lucide-react';
import { useRoutes } from '../context/RoutesContext';
import {
  calculateWalkingMinutes,
  RouteStatus,
  WalkingRoute,
} from '../data/routesData';
import { StatusBadge } from '../components/StatusBadge';

// Exact SVG path definitions so both the drawn line and animated walking dot share identical geometry.
const SVG_PATHS: Record<WalkingRoute['id'], string> = {
  'route-c': 'M 95 255 C 185 95, 300 82, 410 82 C 520 82, 635 95, 725 255',
  'route-a': 'M 95 255 L 250 198 L 570 198 L 725 255',
  'route-b': 'M 95 255 C 205 340, 310 365, 410 365 C 510 365, 615 340, 725 255',
};

const LABEL_POSITIONS: Record<WalkingRoute['id'], { x: number; y: number }> = {
  'route-c': { x: 410, y: 60 },
  'route-a': { x: 410, y: 170 },
  'route-b': { x: 410, y: 392 },
};

function getStrokeColor(status: RouteStatus): string {
  if (status === 'Clear') return '#16A34A';
  if (status === 'Waterlogged/Blocked') return '#DC2626';
  return '#D97706';
}

export function MapPage() {
  const { routes, recommendation, rainCondition, updateRouteStatus, simulateRainReports } =
    useRoutes();

  const [selectedRouteId, setSelectedRouteId] = useState<WalkingRoute['id']>(
    recommendation.recommendedRoute?.id ?? 'route-a'
  );

  const selectedRoute =
    routes.find((r) => r.id === selectedRouteId) ?? routes[0];
  const recommendedId = recommendation.recommendedRoute?.id ?? null;
  const routeA = routes.find((r) => r.id === 'route-a');
  const isUnderpassFlooded =
    routeA?.status === 'Waterlogged/Blocked' || rainCondition === 'Heavy Rain';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-500">
            Interactive SVG Map · Click any route path to inspect
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Neighborhood Flood &amp; Route Map
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Compare how the 3 walking paths cross the underpass, park lane, and market bridge. The recommended clear path glows with an animated walker.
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

      {/* Main Split: Interactive SVG Map + Selected Route Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SVG Map Canvas */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="relative w-full overflow-hidden rounded-lg border border-slate-200 bg-[#EFF4F8]">
            <svg
              viewBox="0 0 820 450"
              role="img"
              aria-label="Stylized neighborhood walking map showing Start, Destination, Route A via Underpass, Route B via Park Lane, and Route C via Market Street Bridge"
              className="w-full h-auto block select-none"
            >
              <defs>
                {/* Soft glow filter for the recommended clear path */}
                <filter id="route-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Subtle rain grid pattern */}
                <pattern
                  id="map-grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="#DCE5EE"
                    strokeWidth="0.75"
                  />
                </pattern>
              </defs>

              {/* Base grid */}
              <rect width="820" height="450" fill="url(#map-grid)" />

              {/* Decorative Urban Context: Canal / Storm Runoff Channel under Bridge */}
              <path
                d="M 390 0 C 378 85, 435 145, 432 230 C 429 310, 385 375, 398 450 L 444 450 C 430 375, 472 310, 474 230 C 476 145, 420 85, 434 0 Z"
                fill="#CBE1F5"
                opacity="0.75"
              />

              {/* Green Park Zone surrounding Route B */}
              <path
                d="M 165 292 C 235 318, 315 325, 410 325 C 505 325, 585 318, 655 292 C 668 355, 580 415, 410 415 C 240 415, 152 355, 165 292 Z"
                fill="#DCFCE7"
                stroke="#BBF7D0"
                strokeWidth="1.5"
              />
              <text
                x="410"
                y="340"
                textAnchor="middle"
                className="fill-emerald-800/70 text-[11px] font-semibold"
              >
                GREEN PARK RESERVE (RAISED PATH)
              </text>

              {/* Park tree clusters */}
              {[
                { cx: 245, cy: 350 },
                { cx: 268, cy: 365 },
                { cx: 560, cy: 352 },
                { cx: 582, cy: 338 },
              ].map((tree, idx) => (
                <circle
                  key={idx}
                  cx={tree.cx}
                  cy={tree.cy}
                  r="10"
                  fill="#86EFAC"
                  stroke="#4ADE80"
                  strokeWidth="1"
                />
              ))}

              {/* City Blocks */}
              <rect x="130" y="95" width="95" height="65" rx="6" fill="#E2E8F0" />
              <rect x="595" y="95" width="95" height="65" rx="6" fill="#E2E8F0" />
              <rect x="260" y="218" width="95" height="52" rx="6" fill="#E2E8F0" />
              <rect x="480" y="218" width="85" height="52" rx="6" fill="#E2E8F0" />

              {/* Elevated Bridge Deck for Route C */}
              <rect
                x="358"
                y="70"
                width="104"
                height="24"
                rx="4"
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="1.5"
              />
              <text
                x="410"
                y="112"
                textAnchor="middle"
                className="fill-slate-600 text-[10px] font-medium"
              >
                Market Bridge (+4.8 m)
              </text>

              {/* Recessed Underpass Chamber on Route A */}
              <g>
                <rect
                  x="352"
                  y="181"
                  width="116"
                  height="34"
                  rx="6"
                  fill={isUnderpassFlooded ? '#DBEAFE' : '#F1F5F9'}
                  stroke={isUnderpassFlooded ? '#3B82F6' : '#94A3B8'}
                  strokeWidth="1.5"
                />
                {/* Animated water ripples when underpass is flooded / heavy rain */}
                {isUnderpassFlooded && (
                  <>
                    <circle
                      cx="410"
                      cy="198"
                      r="10"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="1.5"
                      className="svg-ripple"
                    />
                    <circle
                      cx="410"
                      cy="198"
                      r="10"
                      fill="none"
                      stroke="#60A5FA"
                      strokeWidth="1.2"
                      className="svg-ripple-delayed"
                    />
                    <path
                      d="M 366 205 Q 380 201 394 205 T 422 205 T 452 205"
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth="1.5"
                      opacity="0.7"
                    />
                  </>
                )}
                <text
                  x="410"
                  y="230"
                  textAnchor="middle"
                  className="fill-slate-700 text-[10px] font-semibold"
                >
                  {isUnderpassFlooded
                    ? 'Underpass (Waterlogged)'
                    : 'Station Underpass'}
                </text>
              </g>

              {/* Render the 3 Route Paths */}
              {routes.map((route) => {
                const pathD = SVG_PATHS[route.id];
                const color = getStrokeColor(route.status);
                const isRecommended = recommendedId === route.id;
                const isSelected = selectedRouteId === route.id;
                const isBlocked = route.status === 'Waterlogged/Blocked';
                const isUnknown = route.status === 'Unknown';

                const dashArray = isBlocked
                  ? '10 8'
                  : isUnknown
                  ? '4 6'
                  : undefined;

                return (
                  <g
                    key={route.id}
                    onClick={() => setSelectedRouteId(route.id)}
                    className="cursor-pointer"
                  >
                    {/* Recommended luminous outer aura */}
                    {isRecommended && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#22C55E"
                        strokeWidth="14"
                        strokeLinecap="round"
                        opacity="0.28"
                        filter="url(#route-glow)"
                      />
                    )}

                    {/* Selected focus halo */}
                    {isSelected && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#1D4ED8"
                        strokeWidth="11"
                        strokeLinecap="round"
                        opacity="0.22"
                      />
                    )}

                    {/* Main Colored Path */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={color}
                      strokeWidth={isRecommended ? 5.5 : 4.2}
                      strokeLinecap="round"
                      strokeDasharray={dashArray}
                    />

                    {/* Generous invisible hit-target for easy clicking */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="26"
                      strokeLinecap="round"
                    />

                    {/* Animated Walking Dot on the Recommended Route */}
                    {isRecommended && (
                      <g>
                        <circle r="8" fill="#15803D" stroke="#FFFFFF" strokeWidth="2.5">
                          <animateMotion
                            dur="5.5s"
                            repeatCount="indefinite"
                            path={pathD}
                          />
                        </circle>
                        <circle r="13" fill="#16A34A" opacity="0.25">
                          <animateMotion
                            dur="5.5s"
                            repeatCount="indefinite"
                            path={pathD}
                          />
                        </circle>
                      </g>
                    )}

                    {/* Blocked Warning Marker or Unknown Alert Marker */}
                    {isBlocked && (
                      <g
                        transform={`translate(${
                          route.id === 'route-a'
                            ? 410
                            : route.id === 'route-b'
                            ? 410
                            : 410
                        }, ${
                          route.id === 'route-a'
                            ? 198
                            : route.id === 'route-b'
                            ? 365
                            : 82
                        })`}
                      >
                        <circle r="13" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" />
                        <path
                          d="M 0 -6 L 5.5 4.5 L -5.5 4.5 Z"
                          fill="#DC2626"
                        />
                        <rect x="-0.8" y="-2.5" width="1.6" height="3.5" fill="#FFFFFF" />
                        <circle cx="0" cy="2.6" r="0.9" fill="#FFFFFF" />
                      </g>
                    )}

                    {isUnknown && (
                      <g
                        transform={`translate(${
                          route.id === 'route-a'
                            ? 410
                            : route.id === 'route-b'
                            ? 410
                            : 410
                        }, ${
                          route.id === 'route-a'
                            ? 198
                            : route.id === 'route-b'
                            ? 365
                            : 82
                        })`}
                      >
                        <circle r="13" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
                        <text
                          x="0"
                          y="4.5"
                          textAnchor="middle"
                          className="fill-amber-800 text-[13px] font-bold"
                        >
                          ?
                        </text>
                      </g>
                    )}

                    {/* Route Pill Label */}
                    <g
                      transform={`translate(${LABEL_POSITIONS[route.id].x}, ${
                        LABEL_POSITIONS[route.id].y
                      })`}
                    >
                      <rect
                        x="-92"
                        y="-13"
                        width="184"
                        height="24"
                        rx="6"
                        fill={isSelected ? '#0F172A' : '#FFFFFF'}
                        stroke={isSelected ? '#0F172A' : '#CBD5E1'}
                        strokeWidth="1.2"
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        className={`text-[11px] font-semibold ${
                          isSelected ? 'fill-white' : 'fill-slate-800'
                        }`}
                      >
                        {route.code}: {route.distanceKm.toFixed(1)} km{' '}
                        {isRecommended ? '★ Best' : ''}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Start Node */}
              <g transform="translate(95, 255)">
                <circle r="15" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="3" />
                <circle r="5" fill="#FFFFFF" />
                <rect
                  x="-46"
                  y="22"
                  width="92"
                  height="22"
                  rx="5"
                  fill="#0F172A"
                />
                <text
                  x="0"
                  y="36"
                  textAnchor="middle"
                  className="fill-white text-[11px] font-semibold"
                >
                  START · Home
                </text>
              </g>

              {/* Destination Node */}
              <g transform="translate(725, 255)">
                <circle r="15" fill="#0F172A" stroke="#FFFFFF" strokeWidth="3" />
                <rect x="-4" y="-4" width="8" height="8" rx="1.5" fill="#FFFFFF" />
                <rect
                  x="-54"
                  y="22"
                  width="108"
                  height="22"
                  rx="5"
                  fill="#0F172A"
                />
                <text
                  x="0"
                  y="36"
                  textAnchor="middle"
                  className="fill-white text-[11px] font-semibold"
                >
                  END · City Metro
                </text>
              </g>
            </svg>
          </div>

          {/* Map Legend */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="inline-block w-5 h-1 rounded-full bg-emerald-600" />
                <span>Clear (Solid)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-5 border-t-2 border-dashed border-red-600" />
                <span>Blocked (Dashed + Warning)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-5 border-t-2 border-dotted border-amber-600" />
                <span>Unknown (Dotted)</span>
              </div>
            </div>
            <div className="text-slate-500">
              {recommendation.recommendedRoute
                ? `Animated walker active on ${recommendation.recommendedRoute.code}`
                : 'No active walking path (check warnings)'}
            </div>
          </div>
        </div>

        {/* Right Column: Route Selector + Clicked Route Detail Inspector */}
        <div className="lg:col-span-4 space-y-5">
          {/* Quick Route Tabs */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Select Route on Map
            </div>
            <div className="space-y-2">
              {routes.map((route) => {
                const isSelected = selectedRoute.id === route.id;
                const isWinner = recommendedId === route.id;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => setSelectedRouteId(route.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate flex items-center gap-1.5">
                        <span>{route.code}</span>
                        {isWinner && (
                          <Crown className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{route.name}</div>
                    </div>
                    <StatusBadge status={route.status} compact />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Route Detail Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  {selectedRoute.code} Details
                </span>
                {recommendedId === selectedRoute.id && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2 py-0.5 text-xs font-semibold text-white">
                    <Crown className="h-3 w-3" aria-hidden="true" />
                    <span>Recommended</span>
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-900">{selectedRoute.name}</h2>
              <StatusBadge status={selectedRoute.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-100">
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-1">
                  <RouteIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Distance</span>
                </div>
                <div className="text-lg font-bold text-slate-900 tabular-nums font-[var(--font-mono)]">
                  {selectedRoute.distanceKm.toFixed(1)} km
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Walk Time</span>
                </div>
                <div className="text-lg font-bold text-slate-900 tabular-nums font-[var(--font-mono)]">
                  {calculateWalkingMinutes(selectedRoute.distanceKm)} min
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm text-slate-600">
              <p>{selectedRoute.terrainNote}</p>
              <div className="text-xs text-slate-500 space-y-1 pt-1">
                <div>Hazard watchpoint: {selectedRoute.hazardSpot}</div>
                <div>Elevation: {selectedRoute.elevationNote}</div>
              </div>
            </div>

            {/* Direct status switcher synced with localStorage */}
            <div>
              <label
                htmlFor="map-route-status"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Change {selectedRoute.code} status
              </label>
              <select
                id="map-route-status"
                value={selectedRoute.status}
                onChange={(e) =>
                  updateRouteStatus(selectedRoute.id, e.target.value as RouteStatus)
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="Clear">Clear</option>
                <option value="Waterlogged/Blocked">Waterlogged/Blocked</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>

            {/* Overall Recommendation Footer Note */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 flex items-center gap-1.5">
                {recommendation.outcomeType === 'recommended' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : recommendation.outcomeType === 'all-blocked' ? (
                  <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" aria-hidden="true" />
                ) : (
                  <HelpCircle className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                )}
                <span>{recommendation.headline}</span>
              </span>
              <Link
                to="/compare"
                className="font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Compare</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
