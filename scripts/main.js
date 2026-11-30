// This module manages the control modules centrally
// It initializes and connects other modules together
import { initializeISSMap } from './controllers/main-map-controller.js';
import {
  initializeISSController,
  updateISSInterval,
  getISSInterval,
} from './controllers/iss-controller.js';
import { initializeIntervalController } from './controllers/interval-controller.js';
import { initializeUpdateController } from './controllers/update-controller.js';

// Initialize a map instance
const realisticMap = initializeISSMap();

// Add missing attrs to links in the attribution element of map libre
// After the map has been initialized
const attributionElement = document.querySelector('.maplibregl-ctrl-attrib');
const observer = new MutationObserver(() => {
  attributionElement.querySelectorAll('a').forEach((link) => {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });
});

observer.observe(attributionElement, {
  childList: true,
  subtree: true,
});

// Initialize ISS controller
initializeISSController(realisticMap);

// Initialize interval controller
initializeIntervalController(updateISSInterval, getISSInterval);

// Initialize update controller
initializeUpdateController();
