/**
 * Convert E7 format coordinates to decimal degrees
 * E7 format stores coordinates as integers (multiply decimal by 1e7)
 * Example: 476207067 in E7 = 47.6207067 in decimal
 */
export function e7ToDecimal(coord: number): number {
  return coord / 1e7;
}

/**
 * Convert decimal degrees to E7 format
 */
export function decimalToE7(coord: number): number {
  return Math.round(coord * 1e7);
}

/**
 * Format coordinates for display
 */
export function formatCoordinates(lat: number, lng: number, decimals: number = 6): string {
  return `${lat.toFixed(decimals)}, ${lng.toFixed(decimals)}`;
}
