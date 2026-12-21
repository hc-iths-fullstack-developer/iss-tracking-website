// This module handles API calls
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

// Add a city to Avancera API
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

// Update a favourite city in Avancera API
const updateAvanceraCity = async (city) => {
  try {
    const response = await axios.put(`${AVANCERA_CITIES_API_URL}/${city.id}`, {
      id: city.id,
      name: city.name,
      population: Number(city.population),
    });
    return response.data;
  } catch (error) {
    console.error('Error updating city:', error.response?.data);
    throw error;
  }
};

// Remove a favourite city from Avancera API
const deleteAvanceraCity = async (cityId) => {
  try {
    const response = await axios.delete(`${AVANCERA_CITIES_API_URL}/${cityId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting city:', error);
    throw error;
  }
};

export {
  addAvanceraCity,
  deleteAvanceraCity,
  getAvanceraCitiesData,
  getHistoricalISSData,
  getISSData,
  updateAvanceraCity,
};
