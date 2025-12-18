// Raw Google Timeline JSON structure
export interface TimelineData {
  timelineEdits: TimelineEdit[];
}

export interface TimelineEdit {
  deviceId: string;
  rawSignal: RawSignal;
}

export interface RawSignal {
  signal: Signal;
  additionalTimestamp: string;
  metadata: Metadata;
}

export interface Signal {
  position?: Position;
  activityRecord?: ActivityRecord;
}

export interface Position {
  point: Point;
  accuracyMm: number;
  altitudeMeters?: number;
  source: string;
  timestamp: string;
}

export interface Point {
  latE7: number;  // Latitude in E7 format (multiply by 1e-7 for decimal)
  lngE7: number;  // Longitude in E7 format (multiply by 1e-7 for decimal)
}

export interface ActivityRecord {
  detectedActivities: DetectedActivity[];
  timestamp: string;
}

export interface DetectedActivity {
  activityType: ActivityType;
  probability: number;
}

export type ActivityType =
  | 'STILL'
  | 'WALKING'
  | 'RUNNING'
  | 'ON_BICYCLE'
  | 'IN_VEHICLE'
  | 'IN_ROAD_VEHICLE'
  | 'IN_RAIL_VEHICLE'
  | 'EXITING_VEHICLE'
  | 'TILTING'
  | 'UNKNOWN';

export interface Metadata {
  platform: string;
}

// Processed position point (after E7 conversion)
export interface ProcessedPoint {
  lat: number;
  lng: number;
  timestamp: string;
  accuracy: number;
  altitude?: number;
  source: string;
}

// Processed activity
export interface ProcessedActivity {
  type: ActivityType;
  probability: number;
  timestamp: string;
}
