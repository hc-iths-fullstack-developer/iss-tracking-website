// This module handles API fetching
import axios from 'axios';

// 1. Define API endpoint
const ISS_API_URL = 'https://api.wheretheiss.at/v1/satellites/25544';

// 2. Create fetch data from API function
const getISSData = async () => {
  // On success:
  // Return data (as an object)
  try {
    const response = await axios.get(ISS_API_URL);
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
      `${ISS_API_URL}/positions`,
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

const CITIES_TJÄNST_URL = 'https://avancera.app/cities';

// 2. Create fetch data from API function
const getCitiesData = async () => {
  // On success:
  // Return data (as an object)
  try {
    const response = await axios.get(CITIES_TJÄNST_URL);
    const data = response.data;
    return data;

    // On failure:
    // Log the error in console
  } catch (error) {
    console.error('Could not retrieve cities data:', error);
    return null;
  }
};

export { getCitiesData, getHistoricalISSData, getISSData };
