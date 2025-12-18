import { ProcessedPoint } from '../types/timeline.types';
import { LocationCluster, Visit } from '../types/location.types';
import { haversineDistance } from '../utils/distanceUtils';
import { CLUSTERING_CONFIG, DEFAULT_LOCATION_COLORS } from '../constants/config';

/**
 * DBSCAN (Density-Based Spatial Clustering of Applications with Noise)
 * Groups nearby GPS points into location clusters
 */
export function clusterLocations(
  points: ProcessedPoint[],
  epsilon: number = CLUSTERING_CONFIG.EPSILON_METERS,
  minPoints: number = CLUSTERING_CONFIG.MIN_POINTS
): LocationCluster[] {
  const visited = new Set<number>();
  const clusters: ProcessedPoint[][] = [];
  const noise: Set<number> = new Set();

  for (let i = 0; i < points.length; i++) {
    if (visited.has(i)) continue;

    visited.add(i);
    const neighbors = getNeighbors(points, i, epsilon);

    if (neighbors.length < minPoints) {
      noise.add(i);
      continue;
    }

    // Create new cluster
    const cluster: ProcessedPoint[] = [];
    expandCluster(points, i, neighbors, cluster, visited, epsilon, minPoints);
    clusters.push(cluster);
  }

  // Convert point clusters to LocationCluster objects
  return clusters.map((pointCluster, index) => {
    const center = calculateCentroid(pointCluster);
    const visits = detectVisits(pointCluster);

    return {
      id: `cluster-${index}`,
      centerLat: center.lat,
      centerLng: center.lng,
      points: pointCluster,
      visits,
      label: `Location ${index + 1}`,
      color: DEFAULT_LOCATION_COLORS[index % DEFAULT_LOCATION_COLORS.length],
    };
  });
}

/**
 * Find all neighboring points within epsilon distance
 */
function getNeighbors(
  points: ProcessedPoint[],
  index: number,
  epsilon: number
): number[] {
  const neighbors: number[] = [];
  const point = points[index];

  for (let i = 0; i < points.length; i++) {
    if (i === index) continue;
    const distance = haversineDistance(point.lat, point.lng, points[i].lat, points[i].lng);
    if (distance <= epsilon) {
      neighbors.push(i);
    }
  }

  return neighbors;
}

/**
 * Expand cluster by recursively adding neighboring points
 */
function expandCluster(
  points: ProcessedPoint[],
  index: number,
  neighbors: number[],
  cluster: ProcessedPoint[],
  visited: Set<number>,
  epsilon: number,
  minPoints: number
): void {
  cluster.push(points[index]);

  let i = 0;
  while (i < neighbors.length) {
    const neighborIndex = neighbors[i];

    if (!visited.has(neighborIndex)) {
      visited.add(neighborIndex);
      const newNeighbors = getNeighbors(points, neighborIndex, epsilon);

      if (newNeighbors.length >= minPoints) {
        // Add new neighbors to the list to be processed
        neighbors.push(...newNeighbors);
      }
    }

    // Add to cluster if not already in it
    if (!cluster.some(p => p === points[neighborIndex])) {
      cluster.push(points[neighborIndex]);
    }

    i++;
  }
}

/**
 * Calculate the centroid (center point) of a cluster
 */
function calculateCentroid(points: ProcessedPoint[]): { lat: number; lng: number } {
  const sum = points.reduce(
    (acc, point) => ({
      lat: acc.lat + point.lat,
      lng: acc.lng + point.lng,
    }),
    { lat: 0, lng: 0 }
  );

  return {
    lat: sum.lat / points.length,
    lng: sum.lng / points.length,
  };
}

/**
 * Detect separate visits within a cluster based on time gaps
 */
export function detectVisits(
  clusterPoints: ProcessedPoint[],
  gapThreshold: number = CLUSTERING_CONFIG.VISIT_GAP_THRESHOLD
): Visit[] {
  if (clusterPoints.length === 0) return [];

  // Sort points by timestamp
  const sorted = [...clusterPoints].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const visits: Visit[] = [];
  let currentVisit: ProcessedPoint[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prevTime = new Date(sorted[i - 1].timestamp).getTime();
    const currTime = new Date(sorted[i].timestamp).getTime();
    const gap = currTime - prevTime;

    if (gap > gapThreshold) {
      // End current visit, start new one
      if (currentVisit.length > 0) {
        const visit = createVisit(currentVisit);
        // Only include visits that meet minimum duration
        if (visit.duration >= CLUSTERING_CONFIG.MIN_STAY_DURATION) {
          visits.push(visit);
        }
      }
      currentVisit = [sorted[i]];
    } else {
      currentVisit.push(sorted[i]);
    }
  }

  // Add final visit
  if (currentVisit.length > 0) {
    const visit = createVisit(currentVisit);
    if (visit.duration >= CLUSTERING_CONFIG.MIN_STAY_DURATION) {
      visits.push(visit);
    }
  }

  return visits;
}

/**
 * Create a Visit object from a group of points
 */
function createVisit(points: ProcessedPoint[]): Visit {
  const times = points.map(p => new Date(p.timestamp).getTime());
  const arrivalTime = new Date(Math.min(...times));
  const departureTime = new Date(Math.max(...times));

  return {
    arrivalTime: arrivalTime.toISOString(),
    departureTime: departureTime.toISOString(),
    duration: departureTime.getTime() - arrivalTime.getTime(),
    points,
  };
}
