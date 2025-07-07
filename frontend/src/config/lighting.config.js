// src/config/lighting.config.js
export const LightingConfig = {
    ambient: {
      color: 0x404040,
      intensity: 0.8
    },
    directional: {
      color: 0xffffff,
      intensity: 1.8,
      position: { x: 5, y: 10, z: 7 },
      castShadow: true,
      shadow: {
        mapSize: { width: 2048, height: 2048 },
        camera: { near: 0.5, far: 500 }
      }
    },
    defaultLights: [
      {
        type: 'ambient',
        enabled: true
      },
      {
        type: 'directional',
        enabled: true
      }
    ]
  };
