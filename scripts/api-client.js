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

const OVERPASS_API_URL = 'https://overpass-api.de/api/interpreter';
// Retrieve Swedish cities from OpenStreetMap.
const getCitiesData = async () => {
  const query = `
    [out:json][timeout:25];
    area["ISO3166-1"="SE"][admin_level=2]->.sweden;
    node["place"="city"](area.sweden);
    out center;
  `;
  // On success:
  // Return data (as an object)
  try {
    const response = await axios.post(
      OVERPASS_API_URL,
      new URLSearchParams({ data: query }),
    );
    return response.data.elements;
    // On failure:
    // Log the error in console
  } catch (error) {
    console.error('Could not retrieve Overpass cities data:', error);
    return null;
  }
};

export {
  getAvanceraCitiesData,
  getCitiesData,
  getHistoricalISSData,
  getISSData,
};
