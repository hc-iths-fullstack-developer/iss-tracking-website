// This module handles adding, editing and deleting favourite cities
import {
  addAvanceraCity,
  updateAvanceraCity,
  deleteAvanceraCity,
} from '../api-client.js';

// Dialog elements
const cityDialog = document.getElementById('city-dialog');
const cityForm = document.getElementById('city-form');
const cityDialogTitle = document.getElementById('city-dialog-title');
const cityNameInput = document.getElementById('city-name-input');
const cityPopulationInput = document.getElementById('city-population-input');
const submitCityButton = document.getElementById('submit-city-button');
const closeCityDialogButton = document.getElementById(
  'close-city-dialog-button',
);
const cancelCityDialogButton = document.getElementById(
  'cancel-city-dialog-button',
);

// Form fields
const cityNameField = cityNameInput.parentElement;
const cityPopulationField = cityPopulationInput.parentElement;

// Create delete confirmation message
const deleteMessage = document.createElement('p');
deleteMessage.classList.add('status-text');
deleteMessage.hidden = true;
cityNameField.before(deleteMessage);

// Keep track of current operation and city
let dialogMode = 'add';
let currentCity = null;

// Open dialog to add a city
const openAddCityDialog = (city) => {
  dialogMode = 'add';
  currentCity = null;
  cityForm.reset();
  cityDialogTitle.textContent = 'Add Favourite City';
  submitCityButton.querySelector('.button-text').textContent = 'Add City';
  cityNameField.hidden = false;
  cityPopulationField.hidden = false;
  cityNameInput.required = true;
  cityPopulationInput.required = true;
  deleteMessage.hidden = true;
  cityNameInput.value = city.name;
  cityPopulationInput.value = city.population ?? '';
  cityDialog.showModal();
  cityPopulationInput.focus();
};

// Open dialog to edit a city
const openEditCityDialog = (city) => {
  dialogMode = 'edit';
  currentCity = city;
  cityForm.reset();
  cityDialogTitle.textContent = 'Edit';
  submitCityButton.querySelector('.button-text').textContent = 'Save';
  cityNameField.hidden = false;
  cityPopulationField.hidden = false;
  cityNameInput.required = true;
  cityPopulationInput.required = true;
  deleteMessage.hidden = true;
  cityNameInput.value = city.name;
  cityPopulationInput.value = city.population;
  cityDialog.showModal();
  cityNameInput.focus();
};

// Open dialog to delete a city
const openDeleteCityDialog = (city) => {
  dialogMode = 'delete';
  currentCity = city;
  cityForm.reset();
  cityDialogTitle.textContent = 'Remove';
  submitCityButton.querySelector('.button-text').textContent = 'Remove';
  cityNameField.hidden = true;
  cityPopulationField.hidden = true;
  cityNameInput.required = false;
  cityPopulationInput.required = false;
  deleteMessage.textContent = `Are you sure you want to remove ${city.name} from your favourite cities?`;
  deleteMessage.hidden = false;
  cityDialog.showModal();
  submitCityButton.focus();
};

// Close dialog
const closeCityDialog = () => {
  cityDialog.close();
};

// Handle form submission
const initializeCityDialog = (onCitySaved) => {
  cityForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      if (dialogMode === 'add') {
        await addAvanceraCity({
          name: cityNameInput.value.trim(),
          population: Number(cityPopulationInput.value),
        });
      } else if (dialogMode === 'edit') {
        await updateAvanceraCity({
          id: currentCity.id,
          name: cityNameInput.value.trim(),
          population: Number(cityPopulationInput.value),
        });
      } else if (dialogMode === 'delete') {
        await deleteAvanceraCity(currentCity.id);
      }
      closeCityDialog();
      cityForm.reset();
      currentCity = null;
      await onCitySaved();
    } catch (error) {
      console.error('Could not process favourite city:', error);
    }
  });
  closeCityDialogButton.addEventListener('click', closeCityDialog);
  cancelCityDialogButton.addEventListener('click', closeCityDialog);
};

export {
  initializeCityDialog,
  openAddCityDialog,
  openEditCityDialog,
  openDeleteCityDialog,
};
