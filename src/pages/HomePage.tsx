import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CloudRain,
  Compass,
  Crown,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { useRoutes } from '../context/RoutesContext';
import { calculateWalkingMinutes } from '../data/routesData';
import { StatusBadge } from '../components/StatusBadge';

const HERO_IMAGE = '/src/assets/images/hero_rainy_city_1797259271417.jpg';
const UNDERPASS_IMAGE = '/src/assets/images/underpass_waterlogged_1797259270221.jpg';

export function HomePage() {
  const { routes, recommendation, rainCondition } = useRoutes();
  const [heroImgError, setHeroImgError] = useState(false);
  const [crossSectionImgError, setCrossSectionImgError] = useState(false);

  const recommended = recommendation.recommendedRoute;

  return (
    <div>
      {/* 1. Full-bleed Framed Hero over Stylish Rainy-City 3D Diorama */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="relative overflow-hidden rounded-2xl bg-slate-900 min-h-[460px] sm:min-h-[520px] flex items-end border border-slate-800">
          {!heroImgError ? (
            <img
              src={HERO_IMAGE}
              alt="3D architectural diorama of a rainy city street showing a wet underpass road, elevated park lane, and covered footbridge"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950"
            />
          )}

          {/* Measured contrast scrim for >4.5:1 WCAG AA readability */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-950/20"
          />

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 max-w-3xl space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-blue-200">
              <span>Code the Shift</span>
              <span aria-hidden="true">·</span>
              <span>SDG 13: Climate Action</span>
              <span aria-hidden="true">·</span>
              <span>Weather: {rainCondition}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] text-balance">
              Which Walking Route Can I Use After Heavy Rain?
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Avoid reaching a flooded underpass and turning back. Compare your neighborhood walking paths using simulated rain reports and find the shortest clear route before you step outside.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/checker"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                <span>Check My Route</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to="/map"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-medium text-slate-100 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 backdrop-blur-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Open Route Map</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Live Mini-Preview of the Current Shared Recommendation */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-500">
                Live Recommendation Preview · Synced across all pages
              </div>

              {recommended ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Crown className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {recommended.code}: {recommended.name}
                  </h2>
                  <StatusBadge status={recommended.status} compact />
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <ShieldAlert
                    className={`h-5 w-5 shrink-0 ${
                      recommendation.outcomeType === 'all-blocked'
                        ? 'text-red-600'
                        : 'text-amber-600'
                    }`}
                    aria-hidden="true"
                  />
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {recommendation.headline}
                  </h2>
                </div>
              )}

              <p className="text-sm text-slate-600">{recommendation.message}</p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6 shrink-0">
              {recommended ? (
                <>
                  <div>
                    <div className="text-xs text-slate-500">Distance</div>
                    <div className="text-xl font-bold text-slate-900 tabular-nums font-[var(--font-mono)]">
                      {recommended.distanceKm.toFixed(1)} km
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Walk Time (5 km/h)</div>
                    <div className="text-xl font-bold text-slate-900 tabular-nums font-[var(--font-mono)]">
                      {calculateWalkingMinutes(recommended.distanceKm)} min
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <div className="text-xs text-slate-500">Clear Routes</div>
                  <div className="text-xl font-bold text-slate-900 tabular-nums font-[var(--font-mono)]">
                    0 / {routes.length}
                  </div>
                </div>
              )}

              <Link
                to="/checker"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Adjust Statuses</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Compact 3-route horizontal snapshot */}
          <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {routes.map((route) => {
              const isWinner = recommended?.id === route.id;
              return (
                <div
                  key={route.id}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border ${
                    isWinner
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {route.code} · {route.name}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {route.distanceKm.toFixed(1)} km · {calculateWalkingMinutes(route.distanceKm)} min
                    </div>
                  </div>
                  <StatusBadge status={route.status} compact />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Problem & Climate Context Visual Story */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="relative aspect-[4/3] w-full bg-slate-100">
              {!crossSectionImgError ? (
                <img
                  src={UNDERPASS_IMAGE}
                  alt="Architectural cross-section showing a waterlogged concrete underpass next to a dry elevated park path"
                  referrerPolicy="no-referrer"
                  onError={() => setCrossSectionImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-500 text-sm p-6 text-center">
                  Cross-section comparing recessed flooded underpass and elevated dry park lane
                </div>
              )}
            </div>
            <div className="p-5 text-sm text-slate-600 border-t border-slate-100">
              Recessed underpasses collect stormwater runoff first, while raised park lanes and pedestrian bridges stay passable.
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-blue-700">
                Why DryPath Matters for Urban Walking
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
                The shortest route on paper is often the first to flood.
              </h2>
              <p className="text-slate-600 leading-relaxed">
                As extreme rainfall events become more frequent, low-lying pedestrian underpasses flood within minutes. Walking 10 minutes only to hit waist-deep water wastes time and pushes commuters toward unsafe road crossings or car trips.
              </p>

              <div className="pt-2 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      01. Filter out blocked and risky paths
                    </div>
                    <p className="text-sm text-slate-600">
                      Only routes confirmed as Clear are eligible for recommendation.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Compass className="h-5 w-5 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      02. Pick the shortest safe alternative
                    </div>
                    <p className="text-sm text-slate-600">
                      Compares distances and calculates walking time at a steady 5 km/h pace.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldAlert className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      03. Clear warnings for edge cases
                    </div>
                    <p className="text-sm text-slate-600">
                      If every route is blocked or unverified, DryPath tells you honestly instead of guessing.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-100">
              <Link
                to="/checker"
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                <span>Try the interactive Route Checker</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Explore the Multi-Page Toolkit */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-14">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Explore the Route Toolkit</h2>
          <p className="text-sm text-slate-600 mt-1">
            Every page shares the same live route statuses saved in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/map"
            className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-6 transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <MapPin className="h-5 w-5 text-blue-700" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                Illustrated Route Map
              </h3>
              <p className="text-sm text-slate-600">
                Inspect all 3 paths on an interactive SVG neighborhood map with waterlogged underpass ripples and an animated walking indicator.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700">
              <span>View Route Map</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            to="/compare"
            className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-6 transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <BarChart3 className="h-5 w-5 text-blue-700" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                Distance & Time Comparison
              </h3>
              <p className="text-sm text-slate-600">
                Compare route lengths on a color-coded bar chart alongside a ranked table of distances, walking minutes, and statuses.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700">
              <span>Compare Routes</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            to="/conditions"
            className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-6 transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <CloudRain className="h-5 w-5 text-blue-700" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                Rain Conditions & Reports
              </h3>
              <p className="text-sm text-slate-600">
                Toggle Heavy Rain, Light Rain, or Clear weather visuals and submit simulated waterlogged spot reports.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700">
              <span>Open Rain Simulator</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
