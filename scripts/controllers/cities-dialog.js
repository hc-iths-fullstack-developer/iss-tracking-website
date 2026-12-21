// This module handles adding and editing favourite cities
import { addAvanceraCity } from '../api-client.js';

// Dialog elements
const cityDialog = document.getElementById('city-dialog');
const cityForm = document.getElementById('city-form');
const cityNameInput = document.getElementById('city-name-input');
const cityPopulationInput = document.getElementById('city-population-input');
const closeCityDialogButton = document.getElementById(
  'close-city-dialog-button',
);
const cancelCityDialogButton = document.getElementById(
  'cancel-city-dialog-button',
);

// Open dialog
const openAddCityDialog = (city) => {
  cityForm.reset();
  cityNameInput.value = city.name;
  cityPopulationInput.value = city.population ?? '';
  cityDialog.showModal();
  cityPopulationInput.focus();
};

// Close dialog
const closeCityDialog = () => {
  cityDialog.close();
};

// Handle form submission
const initializeCityDialog = (onCityAdded) => {
  cityForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const city = {
      name: cityNameInput.value.trim(),
      population: Number(cityPopulationInput.value),
    };
    try {
      await addAvanceraCity(city);
      closeCityDialog();
      cityForm.reset();
      await onCityAdded();
    } catch (error) {
      console.error('Could not add favourite city:', error);
    }
  });
  closeCityDialogButton.addEventListener('click', closeCityDialog);
  cancelCityDialogButton.addEventListener('click', closeCityDialog);
};

export { initializeCityDialog, openAddCityDialog };
