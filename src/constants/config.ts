import { ActivityType } from '../types/timeline.types';

// Clustering configuration
export const CLUSTERING_CONFIG = {
  EPSILON_METERS: 75, // Radius for same location (meters)
  MIN_POINTS: 3, // Minimum points to form a cluster
  MIN_STAY_DURATION: 5 * 60 * 1000, // 5 minutes minimum stay (ms)
  VISIT_GAP_THRESHOLD: 30 * 60 * 1000, // 30 min gap = new visit (ms)
};

// Activity type colors
export const ACTIVITY_COLORS: Record<ActivityType, string> = {
  STILL: '#6b7280',
  WALKING: '#10b981',
  RUNNING: '#3b82f6',
  ON_BICYCLE: '#f59e0b',
  IN_VEHICLE: '#8b5cf6',
  IN_ROAD_VEHICLE: '#8b5cf6',
  IN_RAIL_VEHICLE: '#ec4899',
  EXITING_VEHICLE: '#ef4444',
  TILTING: '#14b8a6',
  UNKNOWN: '#9ca3af',
};

// Activity type labels
export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  STILL: 'Still',
  WALKING: 'Walking',
  RUNNING: 'Running',
  ON_BICYCLE: 'Cycling',
  IN_VEHICLE: 'Driving',
  IN_ROAD_VEHICLE: 'Driving',
  IN_RAIL_VEHICLE: 'Public Transit',
  EXITING_VEHICLE: 'Exiting Vehicle',
  TILTING: 'Tilting',
  UNKNOWN: 'Unknown',
};

// Default location colors (for auto-generated locations)
export const DEFAULT_LOCATION_COLORS = [
  '#ef4444', // red
  '#f59e0b', // orange
  '#10b981', // green
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#06b6d4', // cyan
  '#6366f1', // indigo
];
