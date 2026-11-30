// This module initializes the orbit page
import {
  addCityMarker,
  initializeOrbitMap,
} from './controllers/orbit-map-controller.js';
import { initializeCitySearch } from './controllers/city-search-controller.js';
import {
  addSavedCity,
  getSavedCities,
} from './controllers/cities-controller.js';
import { getAvanceraCitiesData } from './api-client.js';
import { renderSavedCities } from './controllers/city-list-controller.js';

// Initialize the orbit map
// Get cities and add markers
const orbitMap = initializeOrbitMap();
// MapLibre needs to finish loading its style
orbitMap.on('load', () => {
  const savedCities = getSavedCities();

  savedCities.forEach((city) => {
    if (city.isOnMap) {
      addCityMarker(orbitMap, city);
    }
  });
});

// Retrieve cities from Avancera to use as initial suggestions
const initializeCities = async () => {
  const cities = await getAvanceraCitiesData();

  if (!cities) {
    return;
  }

  console.log('Available Avancera cities:', cities);
};

// Initialize management of cities
initializeCities();

// Initialize city search
initializeCitySearch((city) => {
  addSavedCity(city);
  addCityMarker(orbitMap, city);
  renderSavedCities(orbitMap);
});

// Display previously saved cities
renderSavedCities(orbitMap);
