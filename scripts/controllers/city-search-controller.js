// This module manages searching for cities using MapLibre Geocoder and Photon
// Code adapted from https://makewithmaplibre.com/globe/ under search.ts
import MaplibreGeocoder from '@maplibre/maplibre-gl-geocoder';
import '@maplibre/maplibre-gl-geocoder/dist/maplibre-gl-geocoder.css';

// Photon API URL
const PHOTON_API_URL = 'https://photon.komoot.io/api/';

// Search for cities using Photon
const photon = {
  forwardGeocode: async ({ query, limit = 5 }) => {
    try {
      const url = new URL(PHOTON_API_URL);
      url.search = new URLSearchParams({
        q: query.trim(),
        layer: 'city',
        limit: String(limit),
        lang: 'en',
      }).toString();
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Photon request failed: ${response.status}`);
      }
      const data = await response.json();
      const features = data.features.map((feature) => {
        const properties = feature.properties;
        return {
          type: 'Feature',
          geometry: feature.geometry,
          properties,
          text: properties.name ?? '',
          place_name: [properties.name, properties.state, properties.country]
            .filter(Boolean)
            .join(', '),
          place_type: ['city'],
          center: feature.geometry.coordinates,
        };
      });
      return {
        type: 'FeatureCollection',
        features,
      };
    } catch (error) {
      console.error('Could not retrieve city search results:', error);
      return {
        type: 'FeatureCollection',
        features: [],
      };
    }
  },
};

// Initialize the city search control
const initializeCitySearch = (onCitySelect) => {
  const searchContainer = document.getElementById('city-search');
  if (!searchContainer) {
    return;
  }
  const geocoder = new MaplibreGeocoder(photon, {
    placeholder: 'Search for a city...',
    showResultsWhileTyping: true,
    debounceSearch: 400,
    flyTo: false,
    marker: false,
    showResultMarkers: false,
    enableEventLogging: false,
    limit: 5,
  });
  // Handle selected search results
  geocoder.on('result', ({ result }) => {
    const properties = result.properties;
    const coordinates = result.geometry.coordinates;
    const city = {
      id: `${properties.osm_type}/${properties.osm_id}`,
      name: properties.name,
      state: properties.state ?? '',
      country: properties.country ?? '',
      population: properties.population ? Number(properties.population) : null,
      latitude: coordinates[1],
      longitude: coordinates[0],
    };
    onCitySelect(city);
    geocoder.clear();
  });
  // Add the search control to the Cities panel
  geocoder.addTo(searchContainer);
};

export { initializeCitySearch };
