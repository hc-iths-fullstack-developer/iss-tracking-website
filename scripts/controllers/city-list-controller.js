// This module is responsible for displaying saved cities
import { getSavedCities } from './cities-controller.js';

// Get the saved cities list element
const savedCitiesList = document.getElementById('saved-cities-list');

// Display saved cities
const renderSavedCities = () => {
  if (!savedCitiesList) {
    return;
  }
  const savedCities = getSavedCities();
  savedCitiesList.innerHTML = '';
  savedCities.forEach((city) => {
    const cityItem = document.createElement('li');
    cityItem.textContent = city.name;
    savedCitiesList.appendChild(cityItem);
  });
};

export { renderSavedCities };
