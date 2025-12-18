# Location Explorer

A web-based application that analyzes your Google Timeline location data to automatically detect places you visit, visualize your movements on an interactive map, and provide insights about your location patterns.

## Features

- **Interactive Map**: Visualize all detected locations with color-coded markers
- **Location Clustering**: Automatically detects distinct places using DBSCAN algorithm
- **Timeline View**: Chronological diary-style view of your day with location transitions
- **Time Analysis**: Charts and statistics showing where you spend your time
- **Location Editor**: Customize location names and colors
- **Privacy-First**: All processing happens in your browser, data never leaves your device
- **Offline Storage**: Processed data is cached locally using IndexedDB

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

The app will open at http://localhost:3000/

### 3. Upload Your Data

1. Export your Google Timeline data from Google Takeout
2. Look for the "Timeline Edits.json" file
3. Drag and drop the file into the application or click to browse

## How It Works

### Location Detection

The app uses **DBSCAN clustering algorithm** to group GPS points into meaningful locations:

- **Epsilon**: 75 meters (configurable) - Points within this radius are considered the same location
- **MinPoints**: 3 - Minimum GPS readings required to form a location
- **Visit Detection**: Time gaps of 30+ minutes separate individual visits

### Data Processing

1. Parses Google Timeline JSON format
2. Converts E7 coordinate format to decimal degrees
3. Clusters GPS points into locations using DBSCAN
4. Detects individual visits based on time gaps
5. Generates timeline with location stays and movements
6. Calculates statistics and analytics

## Tech Stack

- **React 18** + **TypeScript** - UI framework
- **Vite** - Build tool and dev server
- **Leaflet** + **React-Leaflet** - Interactive maps
- **Chart.js** - Data visualization
- **localforage** - IndexedDB wrapper for storage
- **date-fns** - Date formatting

## Project Structure

```
src/
├── components/         # React components
│   ├── Map/           # Map visualization
│   ├── Timeline/      # Timeline view
│   ├── Analytics/     # Charts and stats
│   └── LocationEditor/ # Location editing
├── services/          # Core logic
│   ├── locationClustering.ts  # DBSCAN algorithm
│   ├── dataLoader.ts          # JSON parsing
│   ├── timeCalculator.ts      # Analytics
│   └── storageService.ts      # IndexedDB
├── types/            # TypeScript definitions
├── utils/            # Helper functions
├── constants/        # Configuration
└── context/          # React Context
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Privacy

- All data processing happens entirely in your browser
- No data is sent to any server
- Processed data is stored locally using IndexedDB
- Clear all data anytime with the "Clear Data" button

## Configuration

Clustering parameters can be adjusted in `src/constants/config.ts`:

```typescript
export const CLUSTERING_CONFIG = {
  EPSILON_METERS: 75,        // Location radius
  MIN_POINTS: 3,             // Minimum GPS points
  MIN_STAY_DURATION: 5 * 60 * 1000,  // 5 minutes
  VISIT_GAP_THRESHOLD: 30 * 60 * 1000, // 30 minutes
};
```

## License

MIT
