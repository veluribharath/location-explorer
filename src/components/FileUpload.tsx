import { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { parseTimelineJSON } from '../services/dataLoader';
import { clusterLocations } from '../services/locationClustering';
import { generateTimeline } from '../services/timeCalculator';
import { saveProcessedData, loadProcessedData } from '../services/storageService';

export function FileUpload() {
  const { dispatch } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.json')) {
      dispatch({ type: 'SET_ERROR', payload: 'Please upload a JSON file' });
      return;
    }

    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      // Parse the JSON file
      const { points, activities, dateRange } = await parseTimelineJSON(file);

      // Cluster the points into locations
      const clusters = clusterLocations(points);

      // Generate timeline
      const timeline = generateTimeline(clusters);

      // Save to IndexedDB
      await saveProcessedData(points, activities, clusters, dateRange);

      // Update app state
      dispatch({
        type: 'SET_DATA',
        payload: { points, activities, clusters, timeline, dateRange },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to process file';
      dispatch({ type: 'SET_ERROR', payload: message });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleLoadCached = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const cached = await loadProcessedData();

      if (!cached) {
        dispatch({ type: 'SET_ERROR', payload: 'No cached data found' });
        return;
      }

      const timeline = generateTimeline(cached.clusters);

      dispatch({
        type: 'SET_DATA',
        payload: { ...cached, timeline },
      });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load cached data' });
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 20px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#1f2937' }}>
        Location Explorer
      </h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
        Upload your Google Timeline data to explore your location history
      </p>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${isDragging ? '#3b82f6' : '#d1d5db'}`,
          borderRadius: '8px',
          padding: '3rem 2rem',
          backgroundColor: isDragging ? '#eff6ff' : '#f9fafb',
          cursor: 'pointer',
          transition: 'all 0.3s',
          marginBottom: '1rem',
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📁</div>
        <p style={{ fontSize: '1.125rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
          Drop your Timeline Edits.json here
        </p>
        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>or click to browse files</p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
      </div>

      <button
        onClick={handleLoadCached}
        style={{
          padding: '0.75rem 1.5rem',
          backgroundColor: '#6b7280',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '0.875rem',
          fontWeight: '500',
        }}
      >
        Load Cached Data
      </button>

      <div style={{
        marginTop: '2rem',
        padding: '1rem',
        backgroundColor: '#fef3c7',
        border: '1px solid #fbbf24',
        borderRadius: '6px',
        fontSize: '0.875rem',
        color: '#78350f',
      }}>
        <strong>Privacy Notice:</strong> Your location data is processed entirely in your browser and never sent to any server. Processed data is stored locally on this device only.
      </div>
    </div>
  );
}
