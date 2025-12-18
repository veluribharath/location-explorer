import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { FileUpload } from './components/FileUpload';
import { MapView } from './components/Map/MapView';
import { TimelineView } from './components/Timeline/TimelineView';
import { TimeAnalysis } from './components/Analytics/TimeAnalysis';
import { LocationEditor } from './components/LocationEditor/LocationEditor';
import { clearAllData } from './services/storageService';

type Tab = 'map' | 'timeline' | 'analytics' | 'editor';

function AppContent() {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('map');

  const handleClearData = async () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      await clearAllData();
      dispatch({ type: 'CLEAR_DATA' });
    }
  };

  if (state.isLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '1rem',
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>Processing your location data...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (state.error) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '1rem',
        padding: '2rem',
      }}>
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <h2 style={{ color: '#ef4444', margin: 0 }}>Error</h2>
        <p style={{ color: '#6b7280', textAlign: 'center', maxWidth: '500px' }}>
          {state.error}
        </p>
        <button
          onClick={() => dispatch({ type: 'SET_ERROR', payload: null })}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '1rem',
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (state.clusters.length === 0) {
    return <FileUpload />;
  }

  const tabs: Array<{ id: Tab; label: string; icon: string }> = [
    { id: 'map', label: 'Map', icon: '🗺️' },
    { id: 'timeline', label: 'Timeline', icon: '📅' },
    { id: 'analytics', label: 'Analytics', icon: '📊' },
    { id: 'editor', label: 'Edit', icon: '✏️' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 2rem',
        backgroundColor: '#1f2937',
        color: 'white',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '600' }}>
          Location Explorer
        </h1>
        <button
          onClick={handleClearData}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.875rem',
          }}
        >
          Clear Data
        </button>
      </header>

      {/* Main Content Area */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar with tabs */}
        <div style={{
          width: '80px',
          backgroundColor: '#374151',
          display: 'flex',
          flexDirection: 'column',
          padding: '1rem 0',
          gap: '0.5rem',
        }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '1rem 0.5rem',
                backgroundColor: activeTab === tab.id ? '#1f2937' : 'transparent',
                color: 'white',
                border: 'none',
                borderLeft: activeTab === tab.id ? '4px solid #3b82f6' : '4px solid transparent',
                cursor: 'pointer',
                textAlign: 'center',
                fontSize: '0.75rem',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
                {tab.icon}
              </div>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, backgroundColor: '#f9fafb' }}>
          {activeTab === 'map' && <MapView />}
          {activeTab === 'timeline' && <TimelineView />}
          {activeTab === 'analytics' && <TimeAnalysis />}
          {activeTab === 'editor' && <LocationEditor />}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
