import { ThreeDManager } from 'maplibre-gl-three';

const initialize3DScene = async (map) => {
  const threeDManager = new ThreeDManager();
  await threeDManager.init();
  const threeLayer = threeDManager.createLayer({
    id: 'three-test-layer',
  });

  map.addLayer(threeLayer);
  map.on('remove', () => threeDManager.destroy());
  console.info('Three.js test layer added.');
};

export { initialize3DScene };
