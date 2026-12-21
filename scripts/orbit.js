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
import { getAvanceraCitiesData, getISSData } from './api-client.js';
import {
  renderSavedCities,
  renderFavouriteCities,
} from './controllers/city-list-controller.js';
import { updateISSMarker } from './controllers/main-map-controller.js';
import { initializeCityDialog } from './controllers/cities-dialog.js';
// Initialize the orbit map
// Get cities and add markers
const orbitMap = initializeOrbitMap();

// Retrieve and update the ISS position.
const updateISSPosition = async () => {
  const issData = await getISSData();
  if (!issData) {
    return;
  }
  updateISSMarker(orbitMap, issData.latitude, issData.longitude);
};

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
};

// Initialize management of cities
initializeCities();

// Initialize city search
initializeCitySearch((city) => {
  addSavedCity(city);
  addCityMarker(orbitMap, city);
  renderSavedCities(orbitMap);
});

// Display previously saved and favourite cities
renderSavedCities(orbitMap);
renderFavouriteCities();

// Initialize the city dialog
initializeCityDialog(async () => {
  await renderSavedCities(orbitMap);
  await renderFavouriteCities();
});

// Update the ISS position every five seconds.
updateISSPosition();
setInterval(updateISSPosition, 5000);
