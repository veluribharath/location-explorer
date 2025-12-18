import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline } from 'react-leaflet';
import { Icon, LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useApp } from '../../context/AppContext';
import { formatDuration, formatDistance } from '../../services/timeCalculator';
import { ACTIVITY_COLORS, ACTIVITY_LABELS } from '../../constants/config';

// Fix for default marker icon in production
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

export function MapView() {
  const { state, dispatch } = useApp();
  const { clusters, timeline } = state;

  if (clusters.length === 0) {
    return (
      <div style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6b7280',
      }}>
        No location data available
      </div>
    );
  }

  // Calculate center point from all clusters
  const centerLat = clusters.reduce((sum, c) => sum + c.centerLat, 0) / clusters.length;
  const centerLng = clusters.reduce((sum, c) => sum + c.centerLng, 0) / clusters.length;
  const center: LatLngExpression = [centerLat, centerLng];

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {clusters.map((cluster) => {
          const totalTime = cluster.visits.reduce((sum, v) => sum + v.duration, 0);
          const visitCount = cluster.visits.length;

          return (
            <Circle
              key={cluster.id}
              center={[cluster.centerLat, cluster.centerLng]}
              radius={50}
              pathOptions={{
                color: cluster.color,
                fillColor: cluster.color,
                fillOpacity: 0.6,
              }}
              eventHandlers={{
                click: () => {
                  dispatch({ type: 'SELECT_LOCATION', payload: cluster });
                },
              }}
            >
              <Popup>
                <div style={{ minWidth: '200px' }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: cluster.color }}>
                    {cluster.label}
                  </h3>
                  <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                    <p style={{ margin: '0.25rem 0' }}>
                      <strong>Visits:</strong> {visitCount}
                    </p>
                    <p style={{ margin: '0.25rem 0' }}>
                      <strong>Total time:</strong> {formatDuration(totalTime)}
                    </p>
                    <p style={{ margin: '0.25rem 0' }}>
                      <strong>Avg visit:</strong> {formatDuration(totalTime / visitCount)}
                    </p>
                  </div>
                </div>
              </Popup>
            </Circle>
          );
        })}

        {/* Draw paths between locations */}
        {timeline
          .filter((entry) => entry.type === 'movement' && entry.fromLocation && entry.toLocation)
          .map((movement) => {
            const from = movement.fromLocation!;
            const to = movement.toLocation!;
            const positions: LatLngExpression[] = [
              [from.centerLat, from.centerLng],
              [to.centerLat, to.centerLng],
            ];

            const activityColor = movement.activity
              ? ACTIVITY_COLORS[movement.activity]
              : '#6b7280';

            return (
              <Polyline
                key={movement.id}
                positions={positions}
                pathOptions={{
                  color: activityColor,
                  weight: 3,
                  opacity: 0.7,
                  dashArray: '5, 10',
                }}
              >
                <Popup>
                  <div style={{ minWidth: '200px' }}>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>
                      {from.label} → {to.label}
                    </h3>
                    <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                      {movement.activity && (
                        <p style={{ margin: '0.25rem 0' }}>
                          <strong>Activity:</strong>{' '}
                          <span style={{
                            color: activityColor,
                            fontWeight: '500'
                          }}>
                            {ACTIVITY_LABELS[movement.activity]}
                          </span>
                        </p>
                      )}
                      <p style={{ margin: '0.25rem 0' }}>
                        <strong>Duration:</strong> {formatDuration(movement.duration)}
                      </p>
                      {movement.distance && (
                        <p style={{ margin: '0.25rem 0' }}>
                          <strong>Distance:</strong> {formatDistance(movement.distance)}
                        </p>
                      )}
                    </div>
                  </div>
                </Popup>
              </Polyline>
            );
          })}
      </MapContainer>
    </div>
  );
}
