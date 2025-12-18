import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Popup, useMap } from 'react-leaflet';
import { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useApp } from '../../context/AppContext';
import { LocationLabel, LocationCategory } from '../../types/location.types';
import { saveLocationLabels } from '../../services/storageService';
import { DEFAULT_LOCATION_COLORS } from '../../constants/config';
import { formatDuration } from '../../services/timeCalculator';

// Component to handle map center changes
function MapController({ center, zoom }: { center: LatLngExpression; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export function LocationEditor() {
  const { state, dispatch } = useApp();
  const { clusters, selectedLocation } = state;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (clusters.length === 0) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        color: '#6b7280',
      }}>
        No locations to edit
      </div>
    );
  }

  // Calculate map center and zoom based on selected/hovered location
  const focusedCluster = hoveredId
    ? clusters.find(c => c.id === hoveredId)
    : selectedLocation || clusters[0];

  const mapCenter: LatLngExpression = focusedCluster
    ? [focusedCluster.centerLat, focusedCluster.centerLng]
    : [clusters[0].centerLat, clusters[0].centerLng];

  const mapZoom = focusedCluster ? 15 : 13;

  const handleStartEdit = (clusterId: string, currentLabel: string, currentColor: string) => {
    setEditingId(clusterId);
    setEditName(currentLabel);
    setEditColor(currentColor);
  };

  const handleSaveEdit = async (clusterId: string) => {
    const label: LocationLabel = {
      clusterId,
      customName: editName,
      color: editColor,
    };

    dispatch({ type: 'UPDATE_LOCATION_LABEL', payload: { clusterId, label } });

    // Save to IndexedDB
    const updatedLabels = [...state.labels.filter(l => l.clusterId !== clusterId), label];
    await saveLocationLabels(updatedLabels);

    setEditingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditColor('');
  };

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Map Section - Left Half */}
      <div style={{ flex: 1, height: '100%' }}>
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <MapController center={mapCenter} zoom={mapZoom} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {clusters.map((cluster) => {
            const isHovered = hoveredId === cluster.id;
            const isSelected = selectedLocation?.id === cluster.id;
            const isFocused = isHovered || isSelected;
            const totalTime = cluster.visits.reduce((sum, v) => sum + v.duration, 0);

            return (
              <Circle
                key={cluster.id}
                center={[cluster.centerLat, cluster.centerLng]}
                radius={isFocused ? 75 : 50}
                pathOptions={{
                  color: cluster.color,
                  fillColor: cluster.color,
                  fillOpacity: isFocused ? 0.8 : 0.6,
                  weight: isFocused ? 3 : 2,
                }}
              >
                <Popup>
                  <div style={{ minWidth: '200px' }}>
                    <h3 style={{ margin: '0 0 0.5rem 0', color: cluster.color }}>
                      {cluster.label}
                    </h3>
                    <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                      <p style={{ margin: '0.25rem 0' }}>
                        <strong>Visits:</strong> {cluster.visits.length}
                      </p>
                      <p style={{ margin: '0.25rem 0' }}>
                        <strong>Total time:</strong> {formatDuration(totalTime)}
                      </p>
                    </div>
                  </div>
                </Popup>
              </Circle>
            );
          })}
        </MapContainer>
      </div>

      {/* Editor Section - Right Half */}
      <div style={{
        flex: 1,
        height: '100%',
        overflowY: 'auto',
        padding: '1rem',
        backgroundColor: '#f9fafb',
        borderLeft: '1px solid #e5e7eb',
      }}>
        <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', color: '#1f2937' }}>
          Edit Locations
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
          Hover over a location to see it on the map
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {clusters.map((cluster) => {
            const isEditing = editingId === cluster.id;
            const isSelected = selectedLocation?.id === cluster.id;
            const isHovered = hoveredId === cluster.id;

            return (
              <div
                key={cluster.id}
                onMouseEnter={() => setHoveredId(cluster.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => dispatch({ type: 'SELECT_LOCATION', payload: cluster })}
                style={{
                  border: `2px solid ${isHovered || isSelected ? cluster.color : '#e5e7eb'}`,
                  borderRadius: '8px',
                  padding: '1rem',
                  backgroundColor: isHovered || isSelected ? '#ffffff' : '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: isHovered ? '0 4px 6px rgba(0, 0, 0, 0.1)' : 'none',
                }}
              >
              {isEditing ? (
                <>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                      Location Name
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        fontSize: '0.875rem',
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '0.75rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                      Color
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {DEFAULT_LOCATION_COLORS.map((color) => (
                        <button
                          key={color}
                          onClick={() => setEditColor(color)}
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '4px',
                            backgroundColor: color,
                            border: editColor === color ? '3px solid #1f2937' : '1px solid #d1d5db',
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleSaveEdit(cluster.id)}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                      }}
                    >
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        backgroundColor: '#6b7280',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div
                        style={{
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          backgroundColor: cluster.color,
                        }}
                      />
                      <h3 style={{ margin: 0, fontSize: '1.125rem', color: '#1f2937' }}>
                        {cluster.label}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleStartEdit(cluster.id, cluster.label, cluster.color)}
                      style={{
                        padding: '0.25rem 0.75rem',
                        backgroundColor: '#f3f4f6',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        color: '#374151',
                      }}
                    >
                      Edit
                    </button>
                  </div>

                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    <p style={{ margin: '0.25rem 0' }}>
                      {cluster.visits.length} visits • {cluster.points.length} data points
                    </p>
                  </div>
                </>
              )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
