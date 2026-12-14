import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CloudDrizzle,
  CloudRain,
  Droplets,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { useRoutes } from '../context/RoutesContext';
import { FloodReport, RainCondition, WalkingRoute } from '../data/routesData';
import { StatusBadge } from '../components/StatusBadge';

interface RaindropConfig {
  id: number;
  leftPercent: number;
  delaySec: number;
  durationSec: number;
  heightPx: number;
  opacity: number;
}

const WEATHER_MODES: {
  mode: RainCondition;
  label: string;
  summary: string;
  drainageImpact: string;
  rainfallMmHr: string;
  dropCount: number;
}[] = [
  {
    mode: 'Heavy Rain',
    label: 'Heavy Rain',
    summary: 'Intense downpour. Low-lying underpasses fill rapidly with storm runoff.',
    drainageImpact: 'High flood risk on recessed paths; elevated park & bridge routes advised.',
    rainfallMmHr: '32 mm/hr',
    dropCount: 54,
  },
  {
    mode: 'Light Rain',
    label: 'Light Rain',
    summary: 'Steady drizzle. Shallow puddles form along curbs while drains keep up.',
    drainageImpact: 'Underpass status may be uncertain; park and bridge paths remain walkable.',
    rainfallMmHr: '6 mm/hr',
    dropCount: 22,
  },
  {
    mode: 'Clear',
    label: 'Clear',
    summary: 'Skies cleared and standing water is draining away across the district.',
    drainageImpact: 'All 3 walking corridors typically open once underpass pumps finish clearing.',
    rainfallMmHr: '0 mm/hr',
    dropCount: 0,
  },
];

export function RainConditionsPage() {
  const {
    routes,
    rainCondition,
    floodReports,
    setRainCondition,
    submitFloodReport,
    clearCustomReports,
  } = useRoutes();

  // Form state for "Report a waterlogged spot" simulator
  const [location, setLocation] = useState('');
  const [relatedRouteId, setRelatedRouteId] = useState<WalkingRoute['id'] | 'other'>(
    'route-a'
  );
  const [severity, setSeverity] = useState<FloodReport['severity']>(
    'Knee-deep / Impassable'
  );
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const activeWeather =
    WEATHER_MODES.find((w) => w.mode === rainCondition) ?? WEATHER_MODES[0];

  // Generate deterministic raindrop positions so switching weather modes feels smooth.
  const raindrops: RaindropConfig[] = useMemo(() => {
    const count = activeWeather.dropCount;
    const drops: RaindropConfig[] = [];
    for (let i = 0; i < count; i++) {
      const seed = (i * 37 + 13) % 100;
      drops.push({
        id: i,
        leftPercent: (i * 19 + seed) % 100,
        delaySec: ((i * 0.23) % 1.8),
        durationSec: rainCondition === 'Heavy Rain' ? 0.65 + (i % 4) * 0.12 : 1.15 + (i % 4) * 0.18,
        heightPx: rainCondition === 'Heavy Rain' ? 22 + (i % 3) * 8 : 14 + (i % 3) * 4,
        opacity: rainCondition === 'Heavy Rain' ? 0.55 : 0.38,
      });
    }
    return drops;
  }, [activeWeather.dropCount, rainCondition]);

  function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedLocation = location.trim();
    if (trimmedLocation.length < 3) {
      setFormError('Please enter a street or landmark name (at least 3 characters).');
      setSubmitSuccess(null);
      return;
    }

    setFormError(null);
    submitFloodReport({
      location: trimmedLocation,
      relatedRouteId,
      severity,
      note:
        note.trim() ||
        `Simulated field report logged during ${rainCondition.toLowerCase()} conditions.`,
    });

    const affectedLabel =
      relatedRouteId === 'other'
        ? 'community flood log'
        : `${routes.find((r) => r.id === relatedRouteId)?.code ?? 'selected route'} status`;

    setSubmitSuccess(
      `Report saved for "${trimmedLocation}" and synced to ${affectedLabel}.`
    );
    setLocation('');
    setNote('');
  }

  // Visual mood background classes driven by the Heavy Rain / Light Rain / Clear toggle
  const moodBannerClass =
    rainCondition === 'Heavy Rain'
      ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white border-slate-800'
      : rainCondition === 'Light Rain'
      ? 'bg-gradient-to-br from-slate-800 via-slate-700 to-sky-900 text-white border-slate-700'
      : 'bg-gradient-to-br from-sky-700 via-blue-700 to-emerald-800 text-white border-sky-600';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-8">
      {/* Page Header */}
      <div className="space-y-1.5">
        <div className="text-xs font-medium text-slate-500">
          Weather Simulator &amp; Community Reports
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
          Rain Conditions &amp; Waterlogged Spot Reporter
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
          Toggle rainfall intensity to preview street conditions and submit simulated waterlogged spot reports that update route availability across the whole app.
        </p>
      </div>

      {/* Animated Rain Scene + Weather Mood Toggle */}
      <section
        className={`relative overflow-hidden rounded-2xl border p-6 sm:p-10 transition-colors duration-500 ${moodBannerClass}`}
      >
        {/* Animated Raindrops Layer */}
        {raindrops.length > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {raindrops.map((drop) => (
              <span
                key={`${rainCondition}-${drop.id}`}
                style={{
                  left: `${drop.leftPercent}%`,
                  height: `${drop.heightPx}px`,
                  opacity: drop.opacity,
                  animationDelay: `${drop.delaySec}s`,
                  animationDuration: `${drop.durationSec}s`,
                }}
                className="raindrop-streak absolute top-0 w-[1.5px] rounded-full bg-blue-200/80"
              />
            ))}
          </div>
        )}

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-200">
              {rainCondition === 'Heavy Rain' && <CloudRain className="h-4 w-4" aria-hidden="true" />}
              {rainCondition === 'Light Rain' && <CloudDrizzle className="h-4 w-4" aria-hidden="true" />}
              {rainCondition === 'Clear' && <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />}
              <span>Current Simulation · {activeWeather.rainfallMmHr}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              {activeWeather.label} Conditions
            </h2>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {activeWeather.summary} {activeWeather.drainageImpact}
            </p>

            {/* Quick button to apply weather-matched statuses to the 3 routes */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setRainCondition(rainCondition, true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Droplets className="h-4 w-4 text-blue-700" aria-hidden="true" />
                <span>Sync route statuses to {rainCondition}</span>
              </button>

              <Link
                to="/checker"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>See Route Checker</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 3-Way Segmented Weather Toggle */}
          <div className="bg-black/25 backdrop-blur-sm border border-white/15 rounded-xl p-4 space-y-3 shrink-0">
            <div className="text-xs font-medium text-slate-200">
              Switch Rain Intensity
            </div>
            <div
              role="group"
              aria-label="Rain condition selector"
              className="grid grid-cols-3 gap-1.5 p-1 bg-black/30 rounded-lg"
            >
              {WEATHER_MODES.map((item) => {
                const isActive = rainCondition === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => setRainCondition(item.mode, false)}
                    className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="text-xs text-slate-300">
              Changes animated rain &amp; atmosphere across this page.
            </div>
          </div>
        </div>
      </section>

      {/* Split Layout: Report a Waterlogged Spot Form + Live Community Reports Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form: Report a Waterlogged Spot Simulator */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Report a Waterlogged Spot
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Simulate a pedestrian report. Selecting one of the 3 routes updates its status everywhere immediately.
            </p>
          </div>

          <form onSubmit={handleReportSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="spot-location"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Spot or Landmark Name
              </label>
              <input
                id="spot-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Main Road Underpass Steps"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="spot-route"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Affected Walking Route
              </label>
              <select
                id="spot-route"
                value={relatedRouteId}
                onChange={(e) =>
                  setRelatedRouteId(e.target.value as WalkingRoute['id'] | 'other')
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                {routes.map((route) => (
                  <option key={route.id} value={route.id}>
                    {route.code}: {route.name}
                  </option>
                ))}
                <option value="other">Other nearby crossing (log only)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="spot-severity"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Water Depth / Passability
              </label>
              <select
                id="spot-severity"
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as FloodReport['severity'])
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="Knee-deep / Impassable">
                  Knee-deep / Impassable (sets route Blocked)
                </option>
                <option value="Draining / Unknown">
                  Draining / Unknown (sets route Unknown)
                </option>
                <option value="Ankle-deep Puddles">
                  Ankle-deep Puddles / Passable (sets route Clear)
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="spot-note"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Observation Note (optional)
              </label>
              <textarea
                id="spot-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe drainage, depth, or safe side of the pavement..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800"
              >
                <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            {submitSuccess && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Submit Waterlogged Spot Report
            </button>
          </form>
        </section>

        {/* Right Column: Live Route Status Summary + Recent Community Reports */}
        <section className="lg:col-span-7 space-y-6">
          {/* Current Status Strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Live Impact on Your 3 Routes
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {routes.map((route) => (
                <div
                  key={route.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                >
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {route.code}: {route.name}
                  </div>
                  <StatusBadge status={route.status} compact />
                </div>
              ))}
            </div>
          </div>

          {/* Community Flood Reports Log */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Simulated Spot Reports ({floodReports.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Saved locally in your browser during this session.
                </p>
              </div>
              <button
                type="button"
                onClick={clearCustomReports}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset reports</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {floodReports.map((report) => {
                const routeCode =
                  report.relatedRouteId === 'other'
                    ? 'Nearby Crossing'
                    : routes.find((r) => r.id === report.relatedRouteId)?.code ??
                      'Route';

                return (
                  <article key={report.id} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {report.location}
                      </h3>
                      <span className="text-xs text-slate-500">
                        {report.timestamp}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-medium text-slate-800">{routeCode}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          report.severity === 'Knee-deep / Impassable'
                            ? 'text-red-700'
                            : report.severity === 'Draining / Unknown'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {report.severity}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {report.note}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
