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

  // Initialise a new chart
  return new Chart(canvas, {
    type: 'line',
    data: {
      datasets: [
        {
          label,
          data: chartData,
          pointRadius: 0,
          borderWidth: 2,
          borderColor: '#00f7ff',
          backgroundColor: gradient,
          fill: 'start',
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          type: 'time',
          time: {
            unit: 'hour',
            displayFormats: {
              hour: 'HH:mm',
            },
          },
          ticks: {
            stepSize: 1,
          },
          grid: {
            color: '#2e333888',
          },
          border: {
            color: '#2e333888',
          },
        },
        y: {
          title: {
            display: false,
            text: axisTitle,
          },
          grid: {
            color: '#2e333888',
          },
          border: {
            color: '#2e333888',
          },
        },
      },
    },
  });
};

// Create all ISS history charts
const createISSCharts = (history) => {
  // Destroys each Chart.js instance and releases its canvas on reconnect
  // As Chart.js needs a clear canvas before creating a chart
  charts.forEach((chart) => chart.destroy());
  // Empties the array to store new chart instances
  charts = [];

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

export { createISSCharts };
