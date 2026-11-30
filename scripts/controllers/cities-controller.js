// This module is responsible for managing saved cities
// Gets cities from local storage
// Add or remove a city from saved cities
// Show or hide a saved city on the map
// Set or unset a city as a favourite
import { getStorageItem, setStorageItem } from '../helpers/storage-manager.js';

// Local storage key for saved cities
const CITIES_STORAGE_KEY = 'savedCities';

// Retrieve saved cities from local storage
const getSavedCities = () => {
  const storedCities = getStorageItem(CITIES_STORAGE_KEY, '[]');
  try {
    return JSON.parse(storedCities);
  } catch (error) {
    console.error('Could not retrieve saved cities:', error);
    return [];
  }
};

// Save cities to local storage
const setSavedCities = (cities) => {
  setStorageItem(CITIES_STORAGE_KEY, JSON.stringify(cities));
};

// Add a city to saved cities
const addSavedCity = (city) => {
  const savedCities = getSavedCities();
  // Prevent duplicate cities
  const cityExists = savedCities.some((savedCity) => savedCity.id === city.id);
  if (cityExists) {
    return;
  }
  savedCities.push({
    ...city,
    isFavourite: false,
    isOnMap: true,
  });
  setSavedCities(savedCities);
};

// Toggle favourite status of a city
const toggleFavouriteCity = (cityId) => {
  const savedCities = getSavedCities();
  const updatedCities = savedCities.map((city) =>
    city.id === cityId ? { ...city, isFavourite: !city.isFavourite } : city,
  );
  setSavedCities(updatedCities);
};

// Toggle city visibility on the map
const toggleCityOnMap = (cityId) => {
  const savedCities = getSavedCities();
  const updatedCities = savedCities.map((city) =>
    city.id === cityId ? { ...city, isOnMap: !city.isOnMap } : city,
  );
  setSavedCities(updatedCities);
};

// Remove a city from saved cities in local storage
const removeSavedCity = (cityId) => {
  const savedCities = getSavedCities();
  const updatedCities = savedCities.filter((city) => city.id !== cityId);
  setSavedCities(updatedCities);
};

export {
  addSavedCity,
  getSavedCities,
  removeSavedCity,
  toggleCityOnMap,
  toggleFavouriteCity,
};
