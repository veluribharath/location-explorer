import { TimelineData, ProcessedPoint, ProcessedActivity } from '../types/timeline.types';
import { e7ToDecimal } from '../utils/coordinateUtils';

export interface ParsedData {
  points: ProcessedPoint[];
  activities: ProcessedActivity[];
  dateRange: {
    start: string;
    end: string;
  };
}

/**
 * Parse Google Timeline JSON file and extract position and activity data
 */
export async function parseTimelineJSON(file: File): Promise<ParsedData> {
  const text = await file.text();
  const data: TimelineData = JSON.parse(text);

  const points: ProcessedPoint[] = [];
  const activities: ProcessedActivity[] = [];
  const timestamps: number[] = [];

  // Process each timeline edit entry
  for (const edit of data.timelineEdits) {
    // Skip entries without rawSignal or signal
    if (!edit?.rawSignal?.signal) {
      continue;
    }

    const signal = edit.rawSignal.signal;

    // Extract position data
    if (signal.position) {
      const pos = signal.position;
      // Ensure we have valid coordinates
      if (pos.point?.latE7 && pos.point?.lngE7 && pos.timestamp) {
        const point: ProcessedPoint = {
          lat: e7ToDecimal(pos.point.latE7),
          lng: e7ToDecimal(pos.point.lngE7),
          timestamp: pos.timestamp,
          accuracy: pos.accuracyMm ? pos.accuracyMm / 1000 : 0, // Convert mm to meters
          altitude: pos.altitudeMeters,
          source: pos.source || 'UNKNOWN',
        };
        points.push(point);
        timestamps.push(new Date(pos.timestamp).getTime());
      }
    }

    // Extract activity data
    if (signal.activityRecord?.detectedActivities) {
      for (const activity of signal.activityRecord.detectedActivities) {
        if (activity.activityType && signal.activityRecord.timestamp) {
          const processedActivity: ProcessedActivity = {
            type: activity.activityType,
            probability: activity.probability ?? 0,
            timestamp: signal.activityRecord.timestamp,
          };
          activities.push(processedActivity);
          timestamps.push(new Date(signal.activityRecord.timestamp).getTime());
        }
      }
    }
  }

  // Calculate date range
  if (timestamps.length === 0) {
    throw new Error('No valid location data found in the file. Please check that you uploaded the correct Timeline file.');
  }

  const sortedTimestamps = timestamps.sort((a, b) => a - b);
  const dateRange = {
    start: new Date(sortedTimestamps[0]).toISOString(),
    end: new Date(sortedTimestamps[sortedTimestamps.length - 1]).toISOString(),
  };

  return {
    points,
    activities,
    dateRange,
  };
}

/**
 * Validate that the uploaded file is a valid Timeline JSON
 */
export function validateTimelineJSON(text: string): boolean {
  try {
    const data = JSON.parse(text);
    return (
      data &&
      typeof data === 'object' &&
      'timelineEdits' in data &&
      Array.isArray(data.timelineEdits)
    );
  } catch {
    return false;
  }
}
