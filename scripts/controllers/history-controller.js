// This module handles getting historical ISS data from the API
// It does so in a batch of 10 timestamps at a time (API limit)
import { getHistoricalISSData } from '../api-client.js';

// Total historical window in seconds (10mins)
const HISTORY_WINDOW = 10 * 60;
// Amount of timestamps to get at a time
const TIMESTAMP_SAMPLE_BATCH_SIZE = 10;

// Wait for a specified amount of time
const wait = (milliseconds) => {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
};

// Get historical ISS positions
const getISSHistory = async (updateInterval) => {
  // Convert update interval from milliseconds to seconds
  const timestampSampleInterval = updateInterval / 1000;
  // Calculate the total amount of timestamps needed
  // Include the current timestamp
  const timestampSampleCount =
    Math.floor(HISTORY_WINDOW / timestampSampleInterval) + 1;
  // Generate timestamps
  const timestamps = [];
  // Convert current timestamp to seconds
  // Remove decimals
  const currentTimestamp = Math.floor(Date.now() / 1000);
  // Iterate over the calculated amount of timestamps
  // Increasing the interval by the selected update interval each time
  // Subtract the increased interval from current time
  // to get a timestamp in the past
  for (let index = 0; index < timestampSampleCount; index++) {
    const timestamp = currentTimestamp - index * timestampSampleInterval;
    timestamps.push(timestamp);
  }
  // Invert the array from older to newer for the chart
  timestamps.reverse();
  // Store historical positions
  let historyData = [];
  // Request historical positions in batches of 10
  for (
    let index = 0;
    index < timestamps.length;
    index += TIMESTAMP_SAMPLE_BATCH_SIZE
  ) {
    // Creates a new array containing the next batch of 10 timestamps
    const timestampBatch = timestamps.slice(
      index,
      index + TIMESTAMP_SAMPLE_BATCH_SIZE,
    );
    const data = await getHistoricalISSData(timestampBatch);
    // Stop if a request failed
    if (!data) return null;
    // Add the new data to the existing array
    historyData.push(...data);
    // Wait 1.5s before the next request
    // Because of API request limit
    // This must be a promise otherwise the next line (in the loop) will be executed
    // Instead it waits for the Promise to resolve before continuing.
    if (index + TIMESTAMP_SAMPLE_BATCH_SIZE < timestamps.length) {
      await wait(1500);
    }
  }
  return historyData;
};

export { getISSHistory };
