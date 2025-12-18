import { createContext, useContext, useReducer, ReactNode } from 'react';
import { LocationCluster, TimelineEntry, LocationLabel } from '../types/location.types';
import { ProcessedPoint, ProcessedActivity } from '../types/timeline.types';

interface AppState {
  points: ProcessedPoint[];
  activities: ProcessedActivity[];
  clusters: LocationCluster[];
  timeline: TimelineEntry[];
  labels: LocationLabel[];
  selectedLocation: LocationCluster | null;
  selectedTimelineEntry: TimelineEntry | null;
  isLoading: boolean;
  error: string | null;
  dateRange: { start: string; end: string } | null;
}

type AppAction =
  | { type: 'SET_DATA'; payload: { points: ProcessedPoint[]; activities: ProcessedActivity[]; clusters: LocationCluster[]; timeline: TimelineEntry[]; dateRange: { start: string; end: string } } }
  | { type: 'UPDATE_CLUSTERS'; payload: LocationCluster[] }
  | { type: 'UPDATE_TIMELINE'; payload: TimelineEntry[] }
  | { type: 'SET_LABELS'; payload: LocationLabel[] }
  | { type: 'UPDATE_LOCATION_LABEL'; payload: { clusterId: string; label: LocationLabel } }
  | { type: 'SELECT_LOCATION'; payload: LocationCluster | null }
  | { type: 'SELECT_TIMELINE_ENTRY'; payload: TimelineEntry | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_DATA' };

const initialState: AppState = {
  points: [],
  activities: [],
  clusters: [],
  timeline: [],
  labels: [],
  selectedLocation: null,
  selectedTimelineEntry: null,
  isLoading: false,
  error: null,
  dateRange: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_DATA':
      return {
        ...state,
        points: action.payload.points,
        activities: action.payload.activities,
        clusters: action.payload.clusters,
        timeline: action.payload.timeline,
        dateRange: action.payload.dateRange,
        isLoading: false,
        error: null,
      };
    case 'UPDATE_CLUSTERS':
      return {
        ...state,
        clusters: action.payload,
      };
    case 'UPDATE_TIMELINE':
      return {
        ...state,
        timeline: action.payload,
      };
    case 'SET_LABELS':
      return {
        ...state,
        labels: action.payload,
      };
    case 'UPDATE_LOCATION_LABEL': {
      const { clusterId, label } = action.payload;
      const updatedClusters = state.clusters.map(cluster =>
        cluster.id === clusterId
          ? { ...cluster, label: label.customName, color: label.color, category: label.category }
          : cluster
      );
      const updatedLabels = [...state.labels.filter(l => l.clusterId !== clusterId), label];
      return {
        ...state,
        clusters: updatedClusters,
        labels: updatedLabels,
      };
    }
    case 'SELECT_LOCATION':
      return {
        ...state,
        selectedLocation: action.payload,
      };
    case 'SELECT_TIMELINE_ENTRY':
      return {
        ...state,
        selectedTimelineEntry: action.payload,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case 'CLEAR_DATA':
      return initialState;
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
