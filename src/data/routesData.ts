/**
 * routesData.ts
 * --------------------------------------------------------------------------
 * This shared file holds:
 * 1. The 3 predefined walking routes in our neighborhood.
 * 2. Helper functions to calculate walking time (assuming 5 km/h).
 * 3. The main recommendation algorithm that chooses the shortest "Clear" route.
 * 4. Sample scenarios for the hackathon "Sample Input -> Output" demo panel.
 */

// Only these 3 status values are allowed in our system.
export type RouteStatus = 'Clear' | 'Waterlogged/Blocked' | 'Unknown';

// Rain intensity options used on the Rain Conditions page.
export type RainCondition = 'Heavy Rain' | 'Light Rain' | 'Clear';

// Shape of a single walking route object.
export interface WalkingRoute {
  id: 'route-a' | 'route-b' | 'route-c';
  code: 'Route A' | 'Route B' | 'Route C';
  name: string;
  distanceKm: number;
  status: RouteStatus;
  terrainNote: string;
  hazardSpot: string;
  elevationNote: string;
}

// Shape of a community flood report submitted on the Rain Conditions page.
export interface FloodReport {
  id: string;
  location: string;
  relatedRouteId: WalkingRoute['id'] | 'other';
  severity: 'Knee-deep / Impassable' | 'Ankle-deep Puddles' | 'Draining / Unknown';
  note: string;
  timestamp: string;
}

// Shape of the answer returned by our recommendation algorithm.
export interface RecommendationResult {
  recommendedRoute: WalkingRoute | null;
  clearRoutes: WalkingRoute[];
  blockedRoutes: WalkingRoute[];
  unknownRoutes: WalkingRoute[];
  headline: string;
  message: string;
  warningMessage: string | null;
  outcomeType: 'recommended' | 'all-blocked' | 'unknown-only';
}

// Constant walking speed in kilometers per hour (5 km/h).
export const WALKING_SPEED_KMH = 5;

// 1. Default starting data: 3 predefined routes stored in one shared array.
export const INITIAL_ROUTES: WalkingRoute[] = [
  {
    id: 'route-a',
    code: 'Route A',
    name: 'Main Road via Underpass',
    distanceKm: 1.2,
    status: 'Waterlogged/Blocked',
    terrainNote: 'Shortest path, passes through a low concrete underpass.',
    hazardSpot: 'Station Underpass',
    elevationNote: 'Recessed (-2.4 m below street level)',
  },
  {
    id: 'route-b',
    code: 'Route B',
    name: 'Park Lane',
    distanceKm: 1.8,
    status: 'Clear',
    terrainNote: 'Raised tree-lined gravel and paved park walkway.',
    hazardSpot: 'South Garden Dip',
    elevationNote: 'Elevated (+1.2 m with permeable soil)',
  },
  {
    id: 'route-c',
    code: 'Route C',
    name: 'Market Street Bridge',
    distanceKm: 2.4,
    status: 'Clear',
    terrainNote: 'Longer detour using the overhead pedestrian footbridge.',
    hazardSpot: 'Bridge North Ramp',
    elevationNote: 'Overpass (+4.8 m above drainage)',
  },
];

// Initial simulated community reports so the Rain Conditions page starts populated.
export const INITIAL_FLOOD_REPORTS: FloodReport[] = [
  {
    id: 'rep-1',
    location: 'Station Underpass (Main Road)',
    relatedRouteId: 'route-a',
    severity: 'Knee-deep / Impassable',
    note: 'Storm drain backed up after 25 minutes of heavy rain. Pedestrians turning back.',
    timestamp: '12 mins ago',
  },
  {
    id: 'rep-2',
    location: 'Park Lane Boardwalk',
    relatedRouteId: 'route-b',
    severity: 'Ankle-deep Puddles',
    note: 'Side lawn is wet, but the raised footpath remains dry and walkable.',
    timestamp: '28 mins ago',
  },
];

/**
 * Calculate estimated walking time in minutes.
 * Formula: (distance in km / 5 km per hour) * 60 minutes.
 */
export function calculateWalkingMinutes(distanceKm: number): number {
  const hours = distanceKm / WALKING_SPEED_KMH;
  return Math.round(hours * 60);
}

/**
 * Main Recommendation Algorithm
 * --------------------------------------------------------------------------
 * Step 1: Separate the routes into 3 groups: Clear, Blocked, and Unknown.
 * Step 2: Sort the "Clear" routes from shortest distance to longest distance.
 * Step 3: Handle edge cases clearly:
 *   - Case 1: If there is at least one "Clear" route, recommend the shortest one.
 *             If any other routes are "Unknown", add a helpful warning message.
 *   - Case 2: If NO routes are "Clear" and ALL routes are "Waterlogged/Blocked",
 *             tell the user to wait or avoid travelling.
 *   - Case 3: If NO routes are "Clear" and at least one is "Unknown",
 *             tell the user we cannot safely recommend a route yet.
 */
export function getRouteRecommendation(routes: WalkingRoute[]): RecommendationResult {
  // Step 1: Filter routes into separate arrays based on their current status.
  const clearRoutes = routes
    .filter((route) => route.status === 'Clear')
    // Step 2: Sort clear routes so the shortest distance comes first.
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const blockedRoutes = routes.filter(
    (route) => route.status === 'Waterlogged/Blocked'
  );
  const unknownRoutes = routes.filter((route) => route.status === 'Unknown');

  // Step 3A: We found at least one "Clear" route!
  if (clearRoutes.length > 0) {
    // Pick the first route in our sorted list (this is the shortest clear route).
    const shortestClear = clearRoutes[0];
    const walkingMins = calculateWalkingMinutes(shortestClear.distanceKm);

    // Check if any OTHER route has an "Unknown" status so we can warn the user.
    let warningMessage: string | null = null;
    if (unknownRoutes.length > 0) {
      const unknownNames = unknownRoutes
        .map((r) => `${r.code} (${r.name})`)
        .join(', ');
      warningMessage = `Caution: ${unknownNames} currently ${
        unknownRoutes.length === 1 ? 'has an unknown status' : 'have unknown statuses'
      }. Stick to ${shortestClear.code} or verify conditions before using unconfirmed paths.`;
    }

    return {
      recommendedRoute: shortestClear,
      clearRoutes,
      blockedRoutes,
      unknownRoutes,
      headline: `Take ${shortestClear.code}: ${shortestClear.name}`,
      message: `Shortest clear path at ${shortestClear.distanceKm.toFixed(1)} km (about ${walkingMins} min walk at 5 km/h).`,
      warningMessage,
      outcomeType: 'recommended',
    };
  }

  // Step 3B: No clear routes exist. Check if ALL routes are Waterlogged/Blocked.
  if (blockedRoutes.length === routes.length) {
    return {
      recommendedRoute: null,
      clearRoutes,
      blockedRoutes,
      unknownRoutes,
      headline: 'No Safe Walking Route Available',
      message: 'All routes are blocked right now. Please wait or avoid travelling.',
      warningMessage: null,
      outcomeType: 'all-blocked',
    };
  }

  // Step 3C: No clear routes exist, and remaining non-blocked routes are Unknown.
  return {
    recommendedRoute: null,
    clearRoutes,
    blockedRoutes,
    unknownRoutes,
    headline: 'Unable to Confirm a Clear Route',
    message: "Route status is unknown. We can't safely recommend a route.",
    warningMessage:
      unknownRoutes.length > 0
        ? `Unverified paths: ${unknownRoutes.map((r) => r.code).join(', ')}. Wait for a rain report or check in person before setting off.`
        : null,
    outcomeType: 'unknown-only',
  };
}

/**
 * Generates a realistic random set of statuses for the "Simulate rain reports" button.
 * We avoid repeating the exact same combination twice in a row so every click shows a fresh outcome.
 */
export function generateSimulatedStatuses(
  currentRoutes: WalkingRoute[]
): WalkingRoute[] {
  const possibleStatuses: RouteStatus[] = [
    'Clear',
    'Waterlogged/Blocked',
    'Unknown',
  ];

  // Try up to 6 times to make sure at least one route status actually changes.
  for (let attempt = 0; attempt < 6; attempt++) {
    const nextRoutes = currentRoutes.map((route) => {
      // Give realistic weights: Route A floods more often because of its underpass.
      const randomValue = Math.random();
      let newStatus: RouteStatus;

      if (route.id === 'route-a') {
        if (randomValue < 0.55) newStatus = 'Waterlogged/Blocked';
        else if (randomValue < 0.8) newStatus = 'Unknown';
        else newStatus = 'Clear';
      } else {
        const index = Math.floor(randomValue * possibleStatuses.length);
        newStatus = possibleStatuses[index];
      }

      return { ...route, status: newStatus };
    });

    const changed = nextRoutes.some(
      (route, index) => route.status !== currentRoutes[index].status
    );
    if (changed) {
      return nextRoutes;
    }
  }

  // Fallback toggle if random pick matched previous state
  return currentRoutes.map((route, idx) => ({
    ...route,
    status: idx === 0 ? 'Waterlogged/Blocked' : idx === 1 ? 'Unknown' : 'Clear',
  }));
}

// Preset cases for the "Sample Input -> Output" demo panel on the Route Checker page.
export interface SampleScenario {
  id: string;
  label: string;
  description: string;
  statuses: Record<WalkingRoute['id'], RouteStatus>;
}

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'default-rain',
    label: 'Scenario 1: Underpass Flooded',
    description: 'Shortest route is blocked, so the algorithm skips it and picks the next shortest clear route.',
    statuses: {
      'route-a': 'Waterlogged/Blocked',
      'route-b': 'Clear',
      'route-c': 'Clear',
    },
  },
  {
    id: 'clear-with-unknown',
    label: 'Scenario 2: Unknown Warning',
    description: 'Park Lane is clear, while Route A is unknown—recommends Park Lane and warns about Route A.',
    statuses: {
      'route-a': 'Unknown',
      'route-b': 'Clear',
      'route-c': 'Waterlogged/Blocked',
    },
  },
  {
    id: 'all-blocked',
    label: 'Scenario 3: All Routes Blocked',
    description: 'Extreme storm floods every corridor—triggers the safety hold warning.',
    statuses: {
      'route-a': 'Waterlogged/Blocked',
      'route-b': 'Waterlogged/Blocked',
      'route-c': 'Waterlogged/Blocked',
    },
  },
  {
    id: 'unknown-only',
    label: 'Scenario 4: Only Unknown Left',
    description: 'No route is confirmed clear—refuses to guess and warns the pedestrian.',
    statuses: {
      'route-a': 'Waterlogged/Blocked',
      'route-b': 'Unknown',
      'route-c': 'Unknown',
    },
  },
];
