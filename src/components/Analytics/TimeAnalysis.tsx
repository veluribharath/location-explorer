import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { useApp } from '../../context/AppContext';
import { calculateLocationStats } from '../../services/timeCalculator';
import { formatDuration } from '../../services/timeCalculator';

ChartJS.register(ArcElement, Tooltip, Legend);

export function TimeAnalysis() {
  const { state } = useApp();
  const { clusters } = state;

  if (clusters.length === 0) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        color: '#6b7280',
      }}>
        No data available for analysis
      </div>
    );
  }

  const stats = calculateLocationStats(clusters);

  // Prepare data for pie chart (top 5 + others)
  const topStats = stats.slice(0, 5);
  const othersTime = stats.slice(5).reduce((sum, s) => sum + s.totalTime, 0);

  const chartData = {
    labels: [
      ...topStats.map(s => s.location.label),
      ...(othersTime > 0 ? ['Others'] : []),
    ],
    datasets: [
      {
        data: [
          ...topStats.map(s => s.totalTime / 1000 / 60), // Convert to minutes
          ...(othersTime > 0 ? [othersTime / 1000 / 60] : []),
        ],
        backgroundColor: [
          ...topStats.map(s => s.location.color),
          ...(othersTime > 0 ? ['#9ca3af'] : []),
        ],
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const hours = Math.floor(value / 60);
            const minutes = Math.round(value % 60);
            return `${label}: ${hours}h ${minutes}m`;
          },
        },
      },
    },
  };

  const totalTime = stats.reduce((sum, s) => sum + s.totalTime, 0);
  const totalLocations = clusters.length;
  const totalVisits = clusters.reduce((sum, c) => sum + c.visits.length, 0);

  return (
    <div style={{
      height: '100%',
      overflowY: 'auto',
      padding: '1rem',
    }}>
      <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', color: '#1f2937' }}>
        Time Analysis
      </h2>

      {/* Summary Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        <div style={{
          padding: '1rem',
          backgroundColor: '#eff6ff',
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>
            {totalLocations}
          </div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            Locations
          </div>
        </div>

        <div style={{
          padding: '1rem',
          backgroundColor: '#f0fdf4',
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
            {totalVisits}
          </div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            Total Visits
          </div>
        </div>

        <div style={{
          padding: '1rem',
          backgroundColor: '#fef3c7',
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#f59e0b' }}>
            {formatDuration(totalTime)}
          </div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            Total Time
          </div>
        </div>
      </div>

      {/* Pie Chart */}
      <div style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '1.5rem',
        marginBottom: '2rem',
      }}>
        <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem', color: '#1f2937' }}>
          Time Distribution
        </h3>
        <div style={{ height: '300px' }}>
          <Pie data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Location List */}
      <div style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '1.5rem',
      }}>
        <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem', color: '#1f2937' }}>
          Locations by Time
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {stats.map((stat) => (
            <div
              key={stat.locationId}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                backgroundColor: '#f9fafb',
                borderRadius: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: stat.location.color,
                  }}
                />
                <span style={{ fontWeight: '500', color: '#1f2937' }}>
                  {stat.location.label}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', color: '#1f2937', fontWeight: '500' }}>
                  {formatDuration(stat.totalTime)}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {stat.visitCount} visits • {stat.percentage.toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
