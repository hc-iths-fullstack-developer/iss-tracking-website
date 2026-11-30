// This module is responsible for initializing the flat Mercator orbit map
import { Map as MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-theme/icons.default.css';
import 'maplibre-theme/modern.css';

// workerUrl: lets Vite bundle the worker correctly
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

// Configure the MapLibre worker
setWorkerUrl(workerUrl);

// Store city markers by city ID
const cityMarkers = new Map();

// Initialize the orbit map
const initializeOrbitMap = () => {
  // Get the map container from the HTML
  const mapContainer = document.getElementById('orbit-map');

  // Exit if the container doesn't exist
  if (!mapContainer) {
    return;
  }

  // Create the map using the Mercator projection
  const map = new MapLibreMap({
    attributionControl: true,
    center: [0, 20],
    container: mapContainer,
    style: 'https://tiles.openfreemap.org/styles/dark',
    zoom: 2,
  });

  return map;
};

// Add a city marker to the map
const addCityMarker = (map, city) => {
  // Prevent duplicate markers
  if (cityMarkers.has(city.id)) {
    return;
  }
  const marker = new Marker({
    color: '#ffffff',
  })
    .setLngLat([city.longitude, city.latitude])
    .addTo(map);
  cityMarkers.set(city.id, marker);
};

// Remove a city marker from the map
const removeCityMarker = (cityId) => {
  const marker = cityMarkers.get(cityId);
  if (!marker) {
    return;
  }
  marker.remove();
  cityMarkers.delete(cityId);
};

export { addCityMarker, initializeOrbitMap, removeCityMarker };
