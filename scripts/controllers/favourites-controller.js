// This module is responsible for managing favourite cities
// Retrieving, Adding, and Deleting
import { getStorageItem, setStorageItem } from '../helpers/storage-manager.js';

// Local storage key for favourite cities
const FAVOURITES_STORAGE_KEY = 'favouriteCities';

// Retrieve favourite cities from local storage
const getFavouriteCities = () => {
  const storedCities = getStorageItem(FAVOURITES_STORAGE_KEY, '[]');
  return JSON.parse(storedCities);
};

// Save favourite cities to local storage
const setFavouriteCities = (cities) => {
  setStorageItem(FAVOURITES_STORAGE_KEY, JSON.stringify(cities));
};

// Add a city to favourites
const addFavouriteCity = (city) => {
  const favouriteCities = getFavouriteCities();
  // Prevent duplicate cities
  const cityExists = favouriteCities.some(
    (favouriteCity) => favouriteCity.id === city.id,
  );
  if (cityExists) {
    return;
  }
  favouriteCities.push(city);
  setFavouriteCities(favouriteCities);
};

// Remove a city from favourites
const removeFavouriteCity = (cityId) => {
  const favouriteCities = getFavouriteCities();
  const updatedCities = favouriteCities.filter((city) => city.id !== cityId);
  setFavouriteCities(updatedCities);
};

export { addFavouriteCity, getFavouriteCities, removeFavouriteCity };
