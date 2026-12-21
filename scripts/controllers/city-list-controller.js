// This module is responsible for displaying saved and favourite cities
import {
  getSavedCities,
  removeSavedCity,
  toggleCityOnMap,
} from './cities-controller.js';
import { getAvanceraCitiesData } from '../api-client.js';
import {
  openAddCityDialog,
  openEditCityDialog,
  openDeleteCityDialog,
} from './cities-dialog.js';
import { addCityMarker, removeCityMarker } from './orbit-map-controller.js';

// Get the city list elements
const savedCitiesList = document.getElementById('saved-cities-list');
const favouriteCitiesList = document.getElementById('favorite-cities-list');

// Create a city action button
const createCityButton = (icon, text, callback) => {
  const button = document.createElement('button');
  const buttonIcon = document.createElement('span');
  const buttonText = document.createElement('span');
  button.classList.add('button');
  buttonIcon.classList.add('button-icon', icon);
  buttonText.classList.add('button-text');
  buttonText.textContent = text;
  button.append(buttonIcon, buttonText);
  button.addEventListener('click', callback);
  return button;
};

// Render a city list
const renderCityList = (map, list, cities, favouriteCities = []) => {
  if (!list) {
    return;
  }
  list.replaceChildren();
  cities.forEach((city) => {
    // City
    const cityWrapper = document.createElement('div');
    cityWrapper.classList.add('field-wrapper', 'vertical', 'start-justified');
    const cityItem = document.createElement('li');
    cityItem.classList.add('city-item');
    const cityName = document.createElement('span');
    cityName.textContent = city.name;
    cityName.classList.add('status-text');
    const cityCountry = document.createElement('span');
    cityCountry.textContent = city.country;
    cityCountry.classList.add('label-text', 'label-small');
    // Actions
    const cityActions = document.createElement('div');
    cityActions.classList.add('city-actions-wrapper', 'vertical');
    // Favourite button
    const isFavourite = favouriteCities.some(
      (favouriteCity) =>
        favouriteCity.name.trim().toLowerCase() ===
        city.name.trim().toLowerCase(),
    );
    const favouriteButton = createCityButton(
      'icon-favourite',
      isFavourite ? 'Already a Favourite' : 'Add Favourite',
      () => {
        openAddCityDialog(city);
      },
    );
    favouriteButton.disabled = isFavourite;
    // Map visibility button
    const mapButton = createCityButton(
      city.isOnMap ? 'icon-no-location' : 'icon-location',
      city.isOnMap ? 'Hide on map' : 'Show on map',
      () => {
        toggleCityOnMap(city.id);
        if (city.isOnMap) {
          removeCityMarker(city.id);
        } else {
          addCityMarker(map, city);
        }
        renderSavedCities(map);
      },
    );
    // Remove button
    const removeButton = createCityButton('icon-delete', 'Remove', () => {
      removeCityMarker(city.id);
      removeSavedCity(city.id);
      renderSavedCities(map);
    });
    cityActions.append(favouriteButton, mapButton, removeButton);
    cityWrapper.append(cityCountry, cityName);
    cityItem.append(cityWrapper, cityActions);
    list.appendChild(cityItem);
  });
};

// Render saved cities from Local Storage
const renderSavedCities = async (map) => {
  const savedCities = getSavedCities();
  const favouriteCities = await getAvanceraCitiesData();
  renderCityList(map, savedCitiesList, savedCities, favouriteCities ?? []);
};

// Render favourite cities from the Avancera API
const renderFavouriteCities = async () => {
  if (!favouriteCitiesList) {
    return;
  }
  const favouriteCities = await getAvanceraCitiesData();
  if (!favouriteCities) {
    console.error('Could not display favourite cities.');
    return;
  }
  favouriteCitiesList.replaceChildren();
  favouriteCities.forEach((city) => {
    // City
    const cityItem = document.createElement('li');
    cityItem.classList.add('city-item');
    const cityName = document.createElement('span');
    cityName.textContent = city.name;
    cityName.classList.add('status-text');
    const cityPopulation = document.createElement('span');
    cityPopulation.textContent = `Population: ${city.population.toLocaleString('sv-SE')}`;
    cityPopulation.classList.add('label-text', 'label-small');
    const cityWrapper = document.createElement('div');
    cityWrapper.classList.add('field-wrapper', 'vertical', 'start-justified');
    cityWrapper.append(cityName, cityPopulation);
    // Actions
    const cityActions = document.createElement('div');
    cityActions.classList.add('city-actions-wrapper', 'vertical');
    // Edit button
    const editButton = createCityButton('icon-edit', 'Edit', () => {
      openEditCityDialog(city);
    });
    // Remove button
    const removeButton = createCityButton('icon-delete', 'Remove', () => {
      openDeleteCityDialog(city);
    });
    cityActions.append(editButton, removeButton);
    cityItem.append(cityWrapper, cityActions);
    favouriteCitiesList.appendChild(cityItem);
  });
};

export { renderSavedCities, renderFavouriteCities };
