// This module is the central controller.
// It coordinates the API connection, map initialization and dashboard integration.
import { getISSData } from '../api-client.js';
import { removeISSMarker, updateISSMarker } from './map-controller.js';
import {
  resetDashboard,
  toggleChartLoaders,
  toggleLoaders,
  toggleTelemetry,
  toggleStatusElements,
  updateConnectionStatus,
  updateCountdown,
  updateDashboard,
  updateLastUpdate,
} from '../dashboard.js';
import { toggleUpdateButton } from './update-controller.js';
import { getStorageItem, setStorageItem } from '../helpers/storage-manager.js';
import {
  getISSHistory,
  getLatestISSHistoryPoint,
} from './history-controller.js';
import { createISSCharts, updateISSCharts } from './chart-controller.js';

// Shared variables
let connected = false;
let connecting = false;
let countdownTimer = null;
let nextUpdateTime = null;
let updateTimeout = null;
let map = null;
let requestInProgress = false;
let historyRequested = false;
let historyUpdateTimeout = null;
let historySession = 0;
// Historical chart update interval (5 minutes in ms)
const HISTORY_UPDATE_INTERVAL = 5 * 60 * 1000;
// Set and get the interval from local storage
// If no value use default in ms
const DEFAULT_INTERVAL = 5000;
const savedInterval = Number(
  getStorageItem('updateInterval', DEFAULT_INTERVAL),
);
// Make sure the interval is between 5000 and 60000ms (inclusive)
let updateInterval =
  Number.isInteger(savedInterval) &&
  savedInterval >= 5000 &&
  savedInterval <= 60000
    ? savedInterval
    : DEFAULT_INTERVAL;

// Schedule the next historical data update
const scheduleHistoryUpdate = (session) => {
  if (!connecting || session !== historySession) return;

  historyUpdateTimeout = setTimeout(
    () => updateISSHistory(session),
    HISTORY_UPDATE_INTERVAL,
  );
};

// Fetch and update historical ISS data
const updateISSHistory = async (session) => {
  try {
    // Get the latest historical data point
    const position = await getLatestISSHistoryPoint();

    // Stop if disconnected or a new connection has started
    if (!connecting || session !== historySession) return;

    // Stop here if the request failed
    if (!position) return;

    // Update all historical charts
    updateISSCharts(position);
  } catch (error) {
    console.error('Error updating historical ISS data:', error);
  } finally {
    // Schedule the next update after the current request finishes
    scheduleHistoryUpdate(session);
  }
};

// Get historical ISS data
const loadISSHistory = async (session) => {
  try {
    const history = await getISSHistory();

    if (!history) return;

    // Stop if disconnected or a new connection has started
    if (!connecting || session !== historySession) return;

    // Create historical charts
    createISSCharts(history);
    toggleChartLoaders(false);

    // Start recurring historical updates
    scheduleHistoryUpdate(session);
  } catch (error) {
    console.error('Error retrieving historical ISS data:', error);
  }
};

// Fetch and display ISS data
const updateISSPosition = async () => {
  // Stop here if the user has disconnected or if an update is in progress
  // so that another update isn't scheduled
  if (requestInProgress) return;
  // Mark the request as in progress
  requestInProgress = true;

  try {
    // Get data from a Promise
    const data = await getISSData();
    // Stop here if the user has disconnected
    if (!connecting) return;
    // On failure:
    if (!data || !map) {
      connected = false;
      // Reset countdown if the API request fails for whatever reason
      nextUpdateTime = Date.now() + updateInterval;
      // Schedule the next attempt
      updateTimeout = setTimeout(updateISSPosition, updateInterval);
      // Set error connection status
      updateConnectionStatus('error');
      return;
    }
    // On success:
    connected = true;
    // Request historical data once per connection
    if (!historyRequested) {
      historyRequested = true;
      loadISSHistory(historySession);
    }
    // Show and update the ISS marker on the map
    updateISSMarker(map, data.latitude, data.longitude);
    // Reset countdown to next update deadline
    nextUpdateTime = Date.now() + updateInterval;
    // Start countdown (only if it isn't already running)
    if (!countdownTimer) {
      countdownTimer = setInterval(() => {
        // Get remaining seconds until the next reset
        // (Countdown deadline in the future - current time)
        // (in ms so divide by 1000 to get s)
        const remainingTime = Math.ceil((nextUpdateTime - Date.now()) / 1000);
        updateCountdown(Math.max(0, remainingTime));
      }, 1000);
    }
    // Schedule the next API request
    updateTimeout = setTimeout(updateISSPosition, updateInterval);
    // Show status and telemetry elements
    toggleTelemetry(true);
    toggleStatusElements(true);
    // Hide loaders
    toggleLoaders(false);
    // Show and set data elements to a readable format
    updateDashboard(data);
    updateLastUpdate();
    updateConnectionStatus('live');
    // Enable update button
    toggleUpdateButton(true);
    // Display initial countdown immediately for UI improvement
    // as countDownTimer does not execute for the first 1s
    updateCountdown(updateInterval / 1000);
  } catch (error) {
    console.error('Error updating ISS position:', error);
    if (!connecting) return;
    connected = false;
    // Set error connection status
    updateConnectionStatus('error');
    // Reset countdown deadline
    nextUpdateTime = Date.now() + updateInterval;
    // Schedule another attempt
    updateTimeout = setTimeout(updateISSPosition, updateInterval);
  } finally {
    // Mark the request as finished
    requestInProgress = false;
  }
};

// Connect / Disconnect Toggle
const toggleConnection = () => {
  const buttonTextElement = document.querySelector('#connect-disconnect-text');
  const buttonIconElement = document.querySelector('#connect-disconnect-icon');

  if (!connecting) {
    connecting = true;
    historyRequested = false;
    historySession++;
    // Hide data elements while loading
    toggleTelemetry(false);
    toggleStatusElements(false);
    // Show loaders
    toggleLoaders(true);
    toggleChartLoaders(true);
    // Show connecting status
    updateConnectionStatus('connecting');
    // Initial API request
    updateISSPosition();
    // Toggle button to show disconnect action
    buttonTextElement.textContent = 'Disconnect';
    buttonIconElement.className = 'button-icon icon-disconnect';
    // Reset countdown to next update deadline (5s)
    if (connected) {
      nextUpdateTime = Date.now() + updateInterval;
    }
  } else {
    connecting = false;
    connected = false;
    // Invalidate pending historical requests
    historySession++;
    // Stop recurring historical updates
    clearTimeout(historyUpdateTimeout);
    historyUpdateTimeout = null;
    // Reset countdown
    clearInterval(countdownTimer);
    countdownTimer = null;
    // Reset timeout
    clearTimeout(updateTimeout);
    updateTimeout = null;
    // Reset countdown display
    nextUpdateTime = null;
    // Remove map marker
    removeISSMarker();
    // Show placeholders and hide data elements
    toggleTelemetry(false);
    toggleStatusElements(false);
    // Hide loaders
    toggleLoaders(false);
    toggleChartLoaders(false);
    // Show disconnected status
    updateConnectionStatus('disconnected');
    resetDashboard();
    // Disable updateButton
    toggleUpdateButton(false);
    // Toggle button to show connect action
    buttonTextElement.textContent = 'Connect';
    buttonIconElement.className = 'button-icon icon-connect';
  }
};

// Change update interval
const updateISSInterval = (seconds) => {
  // Convert to ms as we store in ms
  updateInterval = seconds * 1000;
  // Save selected interval to local storage
  setStorageItem('updateInterval', updateInterval);
};

// Request an immediate ISS update
const requestImmediateUpdate = () => {
  console.log('Manual update requested');
  // Dismiss if an existing request is in progress
  // or if not connecting to the API (that is not connected yet)
  if (!connecting || requestInProgress) return;
  // Clear the existing timeout
  clearTimeout(updateTimeout);
  updateTimeout = null;
  // Hide data elements while loading
  toggleTelemetry(false);
  toggleStatusElements(false);
  // Show loaders
  toggleLoaders(true);
  // Show connecting status
  updateConnectionStatus('connecting');
  // Update ISS position
  updateISSPosition();
};

// Initialize ISS controller
const initializeISSController = (mapInstance) => {
  map = mapInstance;
  const connectDisconnectToggle = document.querySelector(
    '#connect-disconnect-toggle',
  );
  connectDisconnectToggle.addEventListener('click', toggleConnection);
};

// Getter for the interval field
// Converted to seconds to use as the field value
const getISSInterval = () => updateInterval / 1000;

export {
  getISSInterval,
  initializeISSController,
  requestImmediateUpdate,
  updateISSInterval,
};
