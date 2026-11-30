// This module receives and displays data on the dashboard
// It shows, hides and updates elements that display data
// As well as loading elements, status elements and placeholders

// Data Elements
const altitudeDataElement = document.querySelector('#iss-altitude-data');
const latitudeDataElement = document.querySelector('#iss-latitude-data');
const longitudeDataElement = document.querySelector('#iss-longitude-data');
const velocityDataElement = document.querySelector('#iss-velocity-data');
// Status Elements
const apiConnectionStatusElement = document.querySelector(
  '#api-connection-status',
);
const connectionIndicatorElement = document.querySelector(
  '#connection-indicator',
);
const lastUpdateStatusElement = document.querySelector('#last-update-status');
const nextUpdateStatusElement = document.querySelector('#next-update-status');
// Form Elements
const setIntervalFieldElement = document.querySelector('#set-interval-field');
// Placeholders
const altitudePlaceholderElement = document.querySelector(
  '#iss-altitude-placeholder',
);
const chartPlaceholderElements =
  document.querySelectorAll('.chart-placeholder');
const latitudePlaceholderElement = document.querySelector(
  '#iss-latitude-placeholder',
);
const longitudePlaceholderElement = document.querySelector(
  '#iss-longitude-placeholder',
);
const velocityPlaceholderElement = document.querySelector(
  '#iss-velocity-placeholder',
);
const lastUpdatePlaceholderElement = document.querySelector(
  '#last-update-placeholder',
);
const nextUpdatePlaceholderElement = document.querySelector(
  '#next-update-placeholder',
);

// Loaders
const chartLoaders = document.querySelectorAll('.loader-chart');
const lastUpdateLoaderElement = document.querySelector('#last-update-loader');
const nextUpdateLoaderElement = document.querySelector('#next-update-loader');
const mapLoaderElement = document.querySelector('#map-loader');
const telemetryLoaders = document.querySelectorAll('.loader-telemetry');

// Shared visibility state
let loadersVisible = false;
let telemetryVisible = false;
let statusElementsVisible = false;
let intervalEditing = false;
let chartLoadersVisible = false;
let chartsVisible = false;

// Toggles between placeholders and data
const updateTelemetryVisibility = () => {
  const telemetryPlaceholders = [
    altitudePlaceholderElement,
    velocityPlaceholderElement,
    latitudePlaceholderElement,
    longitudePlaceholderElement,
  ];
  const telemetryData = [
    altitudeDataElement,
    velocityDataElement,
    latitudeDataElement,
    longitudeDataElement,
  ];
  telemetryPlaceholders.forEach((element) => {
    element.classList.toggle('hidden', telemetryVisible || loadersVisible);
  });
  telemetryData.forEach((element) => {
    element.classList.toggle('hidden', !telemetryVisible || loadersVisible);
  });
};

// Toggle between status placeholders and data
const updateStatusVisibility = () => {
  lastUpdatePlaceholderElement.classList.toggle(
    'hidden',
    statusElementsVisible || loadersVisible,
  );
  lastUpdateStatusElement.classList.toggle('hidden', !statusElementsVisible);
  nextUpdatePlaceholderElement.classList.toggle(
    'hidden',
    statusElementsVisible || loadersVisible || intervalEditing,
  );
  nextUpdateStatusElement.classList.toggle(
    'hidden',
    !statusElementsVisible || intervalEditing,
  );
};

// Toggle between chart placeholders and charts
// Toggle between chart placeholders and charts
const updateChartVisibility = () => {
  chartPlaceholderElements.forEach((element) => {
    element.classList.toggle(
      'hidden',
      chartsVisible || chartLoadersVisible || loadersVisible,
    );
  });
};

// Change dashboard visibility
const updateDashboardVisibility = () => {
  // Show/hide loaders
  telemetryLoaders.forEach((element) => {
    element.classList.toggle('hidden', !loadersVisible);
  });
  chartLoaders.forEach((element) => {
    element.classList.toggle('hidden', !chartLoadersVisible);
  });
  nextUpdateLoaderElement.classList.toggle(
    'hidden',
    !loadersVisible || intervalEditing,
  );
  lastUpdateLoaderElement.classList.toggle('hidden', !loadersVisible);
  mapLoaderElement.classList.toggle('hidden', !loadersVisible);
  // Toggle Telemetry visibility
  updateTelemetryVisibility();
  // Toggle Status
  updateStatusVisibility();
  // Toggle Chart visibility
  updateChartVisibility();
  // Toggle Interval input if editing
  setIntervalFieldElement.classList.toggle('hidden', !intervalEditing);
};

// Show or hide loaders
const toggleLoaders = (visible) => {
  loadersVisible = visible;
  updateDashboardVisibility();
};

// Show or hide chart loaders
const toggleChartLoaders = (visible) => {
  chartLoadersVisible = visible;
  updateDashboardVisibility();
};

// Show or hide historical charts
const toggleCharts = (visible) => {
  chartsVisible = visible;
  updateDashboardVisibility();
};

// Show or hide telemetry elements
const toggleTelemetry = (visible) => {
  telemetryVisible = visible;
  updateDashboardVisibility();
};

// Show or hide status elements
const toggleStatusElements = (visible) => {
  statusElementsVisible = visible;
  updateDashboardVisibility();
};

// Enable or disable interval editing
const toggleIntervalEditing = (editing) => {
  intervalEditing = editing;
  nextUpdatePlaceholderElement.classList.toggle(
    'hidden',
    statusElementsVisible || loadersVisible || intervalEditing,
  );
  nextUpdateStatusElement.classList.toggle(
    'hidden',
    !statusElementsVisible || intervalEditing,
  );
  nextUpdateLoaderElement.classList.toggle(
    'hidden',
    !loadersVisible || intervalEditing,
  );
  setIntervalFieldElement.classList.toggle('hidden', !intervalEditing);
};

// Reset dashboard data to placeholders
const resetDashboard = () => {
  const placeholderText = '';
  altitudeDataElement.textContent = placeholderText;
  velocityDataElement.textContent = placeholderText;
  latitudeDataElement.textContent = placeholderText;
  longitudeDataElement.textContent = placeholderText;
  lastUpdateStatusElement.textContent = placeholderText;
  nextUpdateStatusElement.textContent = placeholderText;
};

// Update connection status elements
const updateConnectionStatus = (status) => {
  const statuses = {
    connecting: {
      text: 'Connecting',
      className: 'indicator-connecting',
    },
    live: {
      text: 'Live',
      className: 'indicator-live',
    },
    disconnected: {
      text: 'Offline',
      className: 'indicator-offline',
    },
    error: {
      text: 'Error',
      className: 'indicator-error',
    },
  };
  const currentStatus = statuses[status];
  apiConnectionStatusElement.textContent = currentStatus.text;
  connectionIndicatorElement.className = `connection-indicator ${currentStatus.className}`;
};

// Update countdown timer display
const updateCountdown = (seconds) => {
  nextUpdateStatusElement.textContent = `${seconds}s`;
};

// Update ISS telemetry with data
const updateDashboard = (data) => {
  altitudeDataElement.textContent = data.altitude.toFixed(2);
  latitudeDataElement.textContent = data.latitude.toFixed(4);
  longitudeDataElement.textContent = data.longitude.toFixed(4);
  velocityDataElement.textContent = data.velocity.toLocaleString('en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// Update last update timestamp
const updateLastUpdate = () => {
  lastUpdateStatusElement.textContent = new Date().toLocaleTimeString('en-GB');
};

export {
  resetDashboard,
  toggleCharts,
  toggleChartLoaders,
  toggleIntervalEditing,
  toggleLoaders,
  toggleStatusElements,
  toggleTelemetry,
  updateConnectionStatus,
  updateCountdown,
  updateDashboard,
  updateLastUpdate,
};
