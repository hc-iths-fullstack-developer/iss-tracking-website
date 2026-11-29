// This module handles getting historical ISS data from the API
// It does so in a batch of 10 timestamps at a time (API limit)
import { getHistoricalISSData } from '../api-client.js';

// Interval between each timestamp in seconds (converted from 5mins)
// 5 mins is a good resolution to plot meaningful data on a graph
const TIMESTAMP_SAMPLE_INTERVAL = 5 * 60;
// Total amount of timestamps to get (2hrs)
const TIMESTAMP_SAMPLE_COUNT = 25;
// Amount of timestamps to get at a time
const TIMESTAMP_SAMPLE_BATCH_SIZE = 10;

// Wait for a specified amount of time
const wait = (milliseconds) => {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
};

// Get historical ISS positions
const getISSHistory = async () => {
  // Generate timestamps
  const timestamps = [];
  // Convert current timestamp to seconds
  // Remove decimals
  const currentTimestamp = Math.floor(Date.now() / 1000);
  // Iterate over the set amount of timestamps
  // Increasing the interval by 5 mins each time (index * interval) for each one
  // Subtract the increased interval from current time
  // to get a timestamp in the past
  for (let index = 0; index < TIMESTAMP_SAMPLE_COUNT; index++) {
    const timestamp = currentTimestamp - index * TIMESTAMP_SAMPLE_INTERVAL;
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

// Get the latest historical ISS position
const getLatestISSHistoryPoint = async () => {
  // Get current timestamp in seconds
  const timestamp = Math.floor(Date.now() / 1000);

  // Request a single historical data point
  const data = await getHistoricalISSData([timestamp]);

  // Return the data point or null on failure
  if (!data || !data.length) return null;

  return data[0];
};

export { getISSHistory, getLatestISSHistoryPoint };
