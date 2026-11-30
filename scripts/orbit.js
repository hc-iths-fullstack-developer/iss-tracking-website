// This module initializes the orbit page
import { initializeOrbitMap } from './controllers/orbit-map-controller.js';
import { initializeCitySearch } from './controllers/city-search-controller.js';
import { addSavedCity } from './controllers/cities-controller.js';
import { getAvanceraCitiesData } from './api-client.js';
import { renderSavedCities } from './controllers/city-list-controller.js';

// Initialize the orbit map
initializeOrbitMap();

// Retrieve cities from Avancera to use as initial suggestions
const initializeCities = async () => {
  const cities = await getAvanceraCitiesData();

  if (!cities) {
    return;
  }

  console.log('Available Avancera cities:', cities);
};

// Initialize Management of cities
initializeCities();

// Initialize city search
initializeCitySearch((city) => {
  addSavedCity(city);
  renderSavedCities();
});

// Display previously saved cities
renderSavedCities();
