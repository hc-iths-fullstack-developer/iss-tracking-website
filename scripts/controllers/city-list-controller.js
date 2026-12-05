// This module is responsible for displaying saved cities
import {
  getSavedCities,
  removeSavedCity,
  toggleFavouriteCity,
  toggleCityOnMap,
} from './cities-controller.js';
import { addCityMarker, removeCityMarker } from './orbit-map-controller.js';

// Get the saved cities list element
const savedCitiesList = document.getElementById('saved-cities-list');

// Display saved cities
const renderSavedCities = (map) => {
  if (!savedCitiesList) {
    return;
  }
  const savedCities = getSavedCities();
  savedCitiesList.replaceChildren();
  savedCities.forEach((city) => {
    // ----- CITY -----
    const cityWrapper = document.createElement('div');
    cityWrapper.classList.add('field-wrapper', 'vertical', 'right-aligned');
    // City
    const cityItem = document.createElement('li');
    cityItem.classList.add('city-item');
    // City name
    const cityName = document.createElement('span');
    cityName.textContent = city.name;
    cityName.classList.add('status-text');
    // City Country
    const cityCountry = document.createElement('span');
    cityCountry.textContent = city.country;
    cityCountry.classList.add('label-text', 'label-small');
    // ----- ACTIONS -----
    // Actions Wrapper
    const cityActions = document.createElement('div');
    cityActions.classList.add('city-actions', 'vertical');
    // Favourite button
    const favouriteButton = document.createElement('button');
    const favouriteButtonIcon = document.createElement('span');
    const favouriteButtonText = document.createElement('span');
    const favouriteIconClass = city.isFavourite
      ? ['button-icon', 'icon-unfavourite']
      : ['button-icon', 'icon-favourite'];
    favouriteButtonIcon.classList.add(...favouriteIconClass);
    favouriteButtonText.textContent = city.isFavourite
      ? 'Remove Favourite'
      : 'Add Favourite';
    favouriteButtonText.classList.add('button-text');
    favouriteButton.classList.add('button');
    favouriteButton.appendChild(favouriteButtonIcon);
    favouriteButton.appendChild(favouriteButtonText);
    favouriteButton.addEventListener('click', () => {
      toggleFavouriteCity(city.id);
      renderSavedCities(map);
    });
    // Map visibility button
    const mapButton = document.createElement('button');
    const mapButtonIcon = document.createElement('span');
    const mapButtonText = document.createElement('span');
    const locationIconClass = city.isOnMap
      ? ['button-icon', 'icon-no-location']
      : ['button-icon', 'icon-location'];
    mapButtonIcon.classList.add(...locationIconClass);
    mapButtonText.textContent = city.isOnMap ? 'Hide on map' : 'Show on map';
    mapButtonText.classList.add('button-text');
    mapButton.classList.add('button');
    mapButton.appendChild(mapButtonIcon);
    mapButton.appendChild(mapButtonText);
    mapButton.addEventListener('click', () => {
      toggleCityOnMap(city.id);
      if (city.isOnMap) {
        removeCityMarker(city.id);
      } else {
        addCityMarker(map, city);
      }
      renderSavedCities(map);
    });
    // Remove button
    const removeButton = document.createElement('button');
    const removeButtonIcon = document.createElement('span');
    const removeButtonText = document.createElement('span');
    removeButtonIcon.classList.add('button-icon', 'icon-remove');
    removeButtonText.classList.add('button-text');
    removeButtonText.textContent = 'Remove';
    removeButton.classList.add('button');
    removeButton.appendChild(removeButtonIcon);
    removeButton.appendChild(removeButtonText);
    removeButton.addEventListener('click', () => {
      removeCityMarker(city.id);
      removeSavedCity(city.id);
      renderSavedCities(map);
    });
    // Add elements to the city list item.
    cityActions.append(favouriteButton, mapButton, removeButton);
    cityWrapper.append(cityCountry, cityName);
    cityItem.append(cityWrapper, cityActions);
    savedCitiesList.appendChild(cityItem);
  });
};

export { renderSavedCities };
