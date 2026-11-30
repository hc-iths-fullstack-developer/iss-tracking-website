// This module initializes the orbit page
import { initializeOrbitMap } from './controllers/orbit-map-controller.js';
import { getAvanceraCitiesData } from './api-client.js';

// Initialize the orbit map
initializeOrbitMap();

// Retrieve cities from Avancera to favourite
const initializeCities = async () => {
  const cities = await getAvanceraCitiesData();
  if (!cities) {
    return;
  }
};

initializeCities();
