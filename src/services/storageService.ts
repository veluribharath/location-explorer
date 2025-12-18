import localforage from 'localforage';
import { LocationCluster, LocationLabel } from '../types/location.types';
import { ProcessedPoint, ProcessedActivity } from '../types/timeline.types';

// Configure localforage
localforage.config({
  name: 'LocationExplorer',
  storeName: 'location_data',
});

const KEYS = {
  RAW_POINTS: 'raw_points',
  RAW_ACTIVITIES: 'raw_activities',
  CLUSTERS: 'clusters',
  LABELS: 'labels',
  DATE_RANGE: 'date_range',
  LAST_UPDATED: 'last_updated',
};

/**
 * Save processed data to IndexedDB
 */
export async function saveProcessedData(
  points: ProcessedPoint[],
  activities: ProcessedActivity[],
  clusters: LocationCluster[],
  dateRange: { start: string; end: string }
): Promise<void> {
  await Promise.all([
    localforage.setItem(KEYS.RAW_POINTS, points),
    localforage.setItem(KEYS.RAW_ACTIVITIES, activities),
    localforage.setItem(KEYS.CLUSTERS, clusters),
    localforage.setItem(KEYS.DATE_RANGE, dateRange),
    localforage.setItem(KEYS.LAST_UPDATED, new Date().toISOString()),
  ]);
}

/**
 * Load processed data from IndexedDB
 */
export async function loadProcessedData(): Promise<{
  points: ProcessedPoint[];
  activities: ProcessedActivity[];
  clusters: LocationCluster[];
  dateRange: { start: string; end: string };
} | null> {
  try {
    const [points, activities, clusters, dateRange] = await Promise.all([
      localforage.getItem<ProcessedPoint[]>(KEYS.RAW_POINTS),
      localforage.getItem<ProcessedActivity[]>(KEYS.RAW_ACTIVITIES),
      localforage.getItem<LocationCluster[]>(KEYS.CLUSTERS),
      localforage.getItem<{ start: string; end: string }>(KEYS.DATE_RANGE),
    ]);

    if (!points || !activities || !clusters || !dateRange) {
      return null;
    }

    return { points, activities, clusters, dateRange };
  } catch {
    return null;
  }
}

/**
 * Save location labels
 */
export async function saveLocationLabels(labels: LocationLabel[]): Promise<void> {
  await localforage.setItem(KEYS.LABELS, labels);
}

/**
 * Load location labels
 */
export async function loadLocationLabels(): Promise<LocationLabel[]> {
  const labels = await localforage.getItem<LocationLabel[]>(KEYS.LABELS);
  return labels || [];
}

/**
 * Clear all stored data
 */
export async function clearAllData(): Promise<void> {
  await localforage.clear();
}

/**
 * Get last updated timestamp
 */
export async function getLastUpdated(): Promise<string | null> {
  return await localforage.getItem<string>(KEYS.LAST_UPDATED);
}
