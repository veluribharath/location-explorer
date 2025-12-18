import { ProcessedPoint, ActivityType } from './timeline.types';

// Location cluster detected by DBSCAN
export interface LocationCluster {
  id: string;
  centerLat: number;
  centerLng: number;
  points: ProcessedPoint[];
  visits: Visit[];
  label: string;
  color: string;
  category?: LocationCategory;
}

// A single visit to a location
export interface Visit {
  arrivalTime: string;
  departureTime: string;
  duration: number; // milliseconds
  points: ProcessedPoint[];
}

// Timeline entry (location stay or movement)
export interface TimelineEntry {
  id: string;
  type: 'location' | 'movement';
  startTime: string;
  endTime: string;
  duration: number;
  location?: LocationCluster;
  activity?: ActivityType;
  fromLocation?: LocationCluster;
  toLocation?: LocationCluster;
  distance?: number; // meters
}

// User-editable location label
export interface LocationLabel {
  clusterId: string;
  customName: string;
  color: string;
  category?: LocationCategory;
}

export type LocationCategory = 'home' | 'work' | 'food' | 'shopping' | 'transit' | 'other';

// Location statistics for analytics
export interface LocationStats {
  locationId: string;
  location: LocationCluster;
  totalTime: number; // milliseconds
  visitCount: number;
  averageVisitDuration: number;
  percentage: number;
}

// Activity statistics
export interface ActivityStats {
  activityType: ActivityType;
  totalTime: number;
  percentage: number;
  occurrences: number;
}
