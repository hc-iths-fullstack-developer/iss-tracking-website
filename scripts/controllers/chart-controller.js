import Chart from 'chart.js/auto';
import 'chartjs-adapter-date-fns';

// Chart canvas elements
const altitudeChartElement = document.querySelector('#iss-altitude-chart');
const latitudeChartElement = document.querySelector('#iss-latitude-chart');
const longitudeChartElement = document.querySelector('#iss-longitude-chart');
const velocityChartElement = document.querySelector('#iss-velocity-chart');

// Set chart defaults
Chart.defaults.font.family = 'Offside';
Chart.defaults.font.size = 10;

// Store chart instances
let charts = [];

// Historical window in seconds (10mins)
const HISTORY_WINDOW = 10 * 60;

// Create a historical chart
const createHistoryChart = (canvas, history, property, label, axisTitle) => {
  // Prepare historical data for Chart.js
  const chartData = history.map((position) => ({
    // Must be in milliseconds
    x: position.timestamp * 1000,
    y: position[property],
  }));

  // Create vertical gradient
  const gradient = canvas.getContext('2d').createLinearGradient(0, 0, 0, 100);
  gradient.addColorStop(0, 'rgba(0, 191, 255, 0.1)');
  gradient.addColorStop(1, 'rgba(0, 191, 255, 0)');
  const BORDER_COLOR = '#00f7ff'; // var(--color-accent)
  const BG_COLOR = '#1b1e22'; // var(--color-card-bg)
  const GRID_BORDER_COLOR = '#2e333888';

  // Initialise and configure a new chart
  return new Chart(canvas, {
    type: 'line',
    data: {
      datasets: [
        {
          label,
          data: chartData,
          borderWidth: 2,
          borderColor: BORDER_COLOR,
          backgroundColor: gradient,
          clip: false,
          fill: 'start',
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: BORDER_COLOR,
          pointHoverBorderWidth: 1,
          tension: 0.3,
        },
      ],
    },
    options: {
      interaction: {
        mode: 'nearest',
        intersect: false,
      },
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          borderWidth: 0,
          boxPadding: 10, // var(--spacing-xs)
          callbacks: {
            labelColor: () => ({
              borderColor: BORDER_COLOR,
              backgroundColor: BG_COLOR,
            }),
          },
        },
      },
      responsive: true,
      scales: {
        x: {
          type: 'time',
          time: {
            unit: 'minute',
            displayFormats: {
              minute: 'HH:mm',
            },
          },
          min: Date.now() - HISTORY_WINDOW * 1000,
          max: Date.now(),
          grid: {
            color: GRID_BORDER_COLOR,
          },
          border: {
            color: GRID_BORDER_COLOR,
          },
        },
        y: {
          title: {
            display: false,
            text: axisTitle,
          },
          grid: {
            color: GRID_BORDER_COLOR,
          },
          border: {
            color: GRID_BORDER_COLOR,
          },
        },
      },
    },
  });
};

// Create all ISS history charts
const createISSCharts = (history) => {
  // Stop if no historical data is available
  if (!history || history.length === 0) return;

  // Destroy existing charts before creating new ones
  destroyISSCharts();

  // Create altitude chart
  charts.push(
    createHistoryChart(
      altitudeChartElement,
      history,
      'altitude',
      'Altitude',
      'Altitude (km)',
    ),
  );

  // Create latitude chart
  charts.push(
    createHistoryChart(
      latitudeChartElement,
      history,
      'latitude',
      'Latitude',
      'Latitude (°)',
    ),
  );

  // Create longitude chart
  charts.push(
    createHistoryChart(
      longitudeChartElement,
      history,
      'longitude',
      'Longitude',
      'Longitude (°)',
    ),
  );

  // Create velocity chart
  charts.push(
    createHistoryChart(
      velocityChartElement,
      history,
      'velocity',
      'Velocity',
      'Velocity (km/h)',
    ),
  );
};

// Add a new historical data point to all charts
const updateISSCharts = (position) => {
  // Match each chart to its corresponding data property
  const properties = ['altitude', 'latitude', 'longitude', 'velocity'];

  // Stop if charts have not been created or position data is invalid
  if (!charts.length || !position || !Number.isFinite(position.timestamp)) {
    return;
  }

  // Update each chart
  charts.forEach((chart, index) => {
    const property = properties[index];
    const dataset = chart.data.datasets[0];
    const timestamp = position.timestamp * 1000;

    // Get the timestamp of the latest data point
    const latestTimestamp = dataset.data[dataset.data.length - 1]?.x;

    // Avoid adding duplicate or older data points
    if (latestTimestamp && timestamp <= latestTimestamp) return;

    // Add the new data point
    dataset.data.push({
      x: timestamp,
      y: position[property],
    });

    // Keep only data points within the 10-minute window
    const oldestTimestamp = timestamp - HISTORY_WINDOW * 1000;
    dataset.data = dataset.data.filter((point) => point.x >= oldestTimestamp);

    // Update chart time window
    chart.options.scales.x.min = oldestTimestamp;
    chart.options.scales.x.max = timestamp;

    // Update without animation
    chart.update();
  });
};

// Destroy all ISS charts
const destroyISSCharts = () => {
  // Destroys each Chart.js instance and releases its canvas on reconnect
  // As Chart.js needs a clear canvas before creating a chart
  charts.forEach((chart) => chart.destroy());

  // Empties the array to store new chart instances
  charts = [];
};

export { createISSCharts, destroyISSCharts, updateISSCharts };
