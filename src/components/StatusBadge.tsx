import { AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import { RouteStatus } from '../data/routesData';

interface StatusBadgeProps {
  status: RouteStatus;
  compact?: boolean;
}

/**
 * Displays a route's status using both color and an explicit icon + text label
 * so state is never conveyed by color alone.
 */
export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  if (status === 'Clear') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 font-medium text-emerald-800 whitespace-nowrap shrink-0 ${
          compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Clear</span>
      </span>
    );
  }

  if (status === 'Waterlogged/Blocked') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 font-medium text-red-800 whitespace-nowrap shrink-0 ${
          compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <AlertTriangle className="h-3.5 w-3.5 text-red-600 shrink-0" aria-hidden="true" />
        <span>Waterlogged / Blocked</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 font-medium text-amber-900 whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <HelpCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
      <span>Unknown</span>
    </span>
  );
}
