// This module handles API fetching
import axios from 'axios';

const WHERE_THE_ISS_AT_API_URL =
  'https://api.wheretheiss.at/v1/satellites/25544';
// Create fetch data from API function
const getISSData = async () => {
  // On success:
  // Return data (as an object)
  try {
    const response = await axios.get(WHERE_THE_ISS_AT_API_URL);
    const data = response.data;
    return data;
    // On failure:
    // Log the error in console
  } catch (error) {
    console.error('Could not retrieve ISS position:', error);
    return null;
  }
};

// Get historical ISS positions for a batch of timestamps
const getHistoricalISSData = async (timestamps) => {
  // On success:
  // Return data (as an array)
  try {
    const response = await axios.get(
      // satellites/[id]/positions
      // Returns a list in which each entry contains position,
      // velocity, and other related information about a satellite for a comma
      // delimited list of timestamps (up to 10). [id] is required and should be
      // the NORAD catalog id. For the ISS, that id is 25544.
      `${WHERE_THE_ISS_AT_API_URL}/positions`,
      // Axios config obj with expected timestamps query parameter expected by the ISS API
      {
        params: {
          timestamps: timestamps.join(','),
        },
      },
    );
    const data = response.data;
    return data;
    // On failure:
    // Log the error in console
  } catch (error) {
    console.error('Could not retrieve historical ISS positions:', error);
    return null;
  }
};

const AVANCERA_CITIES_API_URL = 'https://avancera.app/cities';
// Create fetch data from API function
const getAvanceraCitiesData = async () => {
  // On success:
  // Return data (as an object)
  try {
    const response = await axios.get(AVANCERA_CITIES_API_URL);
    const data = response.data;
    return data;
    // On failure:
    // Log the error in console
  } catch (error) {
    console.error('Could not retrieve Avancera cities data:', error);
    return null;
  }
};

// Add a city to the Cities API
const addAvanceraCity = async (city) => {
  try {
    const response = await axios.post(AVANCERA_CITIES_API_URL, {
      name: city.name,
      // Make sure to convert this to number as forms return strings
      population: Number(city.population),
    });
    return response.data;
  } catch (error) {
    console.error('Error adding city:', error);
    throw error;
  }
};

const PHOTON_API_URL = 'https://photon.komoot.io/api/';
// Search for Swedish cities using Photon.
const getCitiesData = async (cityName) => {
  // Ignore empty searches.
  if (!cityName.trim()) {
    return [];
  }
  try {
    const response = await axios.get(PHOTON_API_URL, {
      params: {
        q: cityName.trim(),
        countrycode: 'SE',
        layer: 'city',
        limit: 5,
      },
    });
    // Convert Photon saved city object
    const cities = response.data.features.map((feature) => {
      const properties = feature.properties;
      const coordinates = feature.geometry.coordinates;
      return {
        id: `${properties.osm_type}/${properties.osm_id}`,
        name: properties.name,
        latitude: coordinates[1],
        longitude: coordinates[0],
      };
    });
    return cities;
  } catch (error) {
    console.error('Could not retrieve city search results:', error);
    return null;
  }
};

export {
  addAvanceraCity,
  getAvanceraCitiesData,
  getCitiesData,
  getHistoricalISSData,
  getISSData,
};
