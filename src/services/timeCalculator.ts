import { LocationCluster, LocationStats, ActivityStats, TimelineEntry } from '../types/location.types';
import { ProcessedActivity, ActivityType } from '../types/timeline.types';
import { haversineDistance, formatDistance as utilFormatDistance } from '../utils/distanceUtils';

// Re-export formatDistance for convenience
export { formatDistance } from '../utils/distanceUtils';

/**
 * Calculate time statistics for each location
 */
export function calculateLocationStats(clusters: LocationCluster[]): LocationStats[] {
  const totalTimeAcrossAll = clusters.reduce((sum, cluster) => {
    return sum + calculateTotalTime(cluster);
  }, 0);

  const stats: LocationStats[] = clusters.map(cluster => {
    const totalTime = calculateTotalTime(cluster);
    const visitCount = cluster.visits.length;
    const averageVisitDuration = visitCount > 0 ? totalTime / visitCount : 0;
    const percentage = totalTimeAcrossAll > 0 ? (totalTime / totalTimeAcrossAll) * 100 : 0;

    return {
      locationId: cluster.id,
      location: cluster,
      totalTime,
      visitCount,
      averageVisitDuration,
      percentage,
    };
  });

  // Sort by total time (descending)
  return stats.sort((a, b) => b.totalTime - a.totalTime);
}

/**
 * Calculate total time spent at a location
 */
function calculateTotalTime(cluster: LocationCluster): number {
  return cluster.visits.reduce((sum, visit) => sum + visit.duration, 0);
}

/**
 * Calculate activity statistics
 */
export function calculateActivityStats(activities: ProcessedActivity[]): ActivityStats[] {
  const activityMap = new Map<ActivityType, { totalTime: number; occurrences: number }>();

  // Group activities by type
  for (const activity of activities) {
    const existing = activityMap.get(activity.type) || { totalTime: 0, occurrences: 0 };
    activityMap.set(activity.type, {
      totalTime: existing.totalTime,
      occurrences: existing.occurrences + 1,
    });
  }

  const totalOccurrences = activities.length;

  // Convert to stats array
  const stats: ActivityStats[] = Array.from(activityMap.entries()).map(
    ([activityType, data]) => ({
      activityType,
      totalTime: data.totalTime,
      percentage: totalOccurrences > 0 ? (data.occurrences / totalOccurrences) * 100 : 0,
      occurrences: data.occurrences,
    })
  );

  return stats.sort((a, b) => b.occurrences - a.occurrences);
}

/**
 * Generate timeline entries from location clusters
 */
export function generateTimeline(clusters: LocationCluster[]): TimelineEntry[] {
  const timeline: TimelineEntry[] = [];

  // Extract all visits from clusters
  const visits = clusters.flatMap(cluster =>
    cluster.visits.map(visit => ({
      type: 'location' as const,
      startTime: visit.arrivalTime,
      endTime: visit.departureTime,
      duration: visit.duration,
      location: cluster,
    }))
  );

  // Sort chronologically
  const sortedVisits = visits.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  // Add visits and movement entries
  for (let i = 0; i < sortedVisits.length; i++) {
    const current = sortedVisits[i];

    // Add location visit
    timeline.push({
      id: `timeline-${i * 2}`,
      type: 'location',
      startTime: current.startTime,
      endTime: current.endTime,
      duration: current.duration,
      location: current.location,
    });

    // Add movement between locations (if not the last visit)
    if (i < sortedVisits.length - 1) {
      const next = sortedVisits[i + 1];
      const gapDuration =
        new Date(next.startTime).getTime() - new Date(current.endTime).getTime();

      if (gapDuration > 0 && current.location && next.location) {
        const distance = haversineDistance(
          current.location.centerLat,
          current.location.centerLng,
          next.location.centerLat,
          next.location.centerLng
        );

        timeline.push({
          id: `timeline-${i * 2 + 1}`,
          type: 'movement',
          startTime: current.endTime,
          endTime: next.startTime,
          duration: gapDuration,
          fromLocation: current.location,
          toLocation: next.location,
          distance,
        });
      }
    }
  }

  return timeline;
}

/**
 * Format duration in a human-readable way
 */
export function formatDuration(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  } else if (minutes > 0) {
    return `${minutes}m`;
  } else {
    return `${seconds}s`;
  }
}
