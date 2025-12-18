import { format } from 'date-fns';
import { useApp } from '../../context/AppContext';
import { formatDuration, formatDistance } from '../../services/timeCalculator';
import { ACTIVITY_COLORS, ACTIVITY_LABELS } from '../../constants/config';

export function TimelineView() {
  const { state, dispatch } = useApp();
  const { timeline } = state;

  if (timeline.length === 0) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        color: '#6b7280',
      }}>
        No timeline data available
      </div>
    );
  }

  return (
    <div style={{
      height: '100%',
      overflowY: 'auto',
      padding: '1rem',
    }}>
      <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', color: '#1f2937' }}>
        Timeline
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {timeline.map((entry) => {
          const startTime = new Date(entry.startTime);
          const isLocation = entry.type === 'location';

          return (
            <div
              key={entry.id}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '1rem',
                backgroundColor: isLocation ? '#ffffff' : '#f9fafb',
                cursor: 'pointer',
                transition: 'box-shadow 0.2s',
              }}
              onClick={() => {
                if (isLocation && entry.location) {
                  dispatch({ type: 'SELECT_LOCATION', payload: entry.location });
                }
                dispatch({ type: 'SELECT_TIMELINE_ENTRY', payload: entry });
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {isLocation ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: entry.location?.color || '#6b7280',
                      }}
                    />
                    <h3 style={{ margin: 0, fontSize: '1.125rem', color: '#1f2937' }}>
                      {entry.location?.label || 'Unknown Location'}
                    </h3>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    <p style={{ margin: '0.25rem 0' }}>
                      {format(startTime, 'h:mm a')} - {format(new Date(entry.endTime), 'h:mm a')}
                    </p>
                    <p style={{ margin: '0.25rem 0' }}>
                      Duration: {formatDuration(entry.duration)}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div
                      style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        backgroundColor: entry.activity ? ACTIVITY_COLORS[entry.activity] : '#6b7280',
                        color: 'white',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                      }}
                    >
                      {entry.activity ? ACTIVITY_LABELS[entry.activity] : 'Moving'}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    <p style={{ margin: '0.25rem 0' }}>
                      {entry.fromLocation?.label} → {entry.toLocation?.label}
                    </p>
                    <p style={{ margin: '0.25rem 0' }}>
                      {formatDuration(entry.duration)}
                      {entry.distance && ` • ${formatDistance(entry.distance)}`}
                    </p>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
